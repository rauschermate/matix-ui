#!/usr/bin/env node

/**
 * Decides which CI jobs a diff needs. Prints `key=value` lines for
 * $GITHUB_OUTPUT:
 *
 *   packages=true|false      run the packed-consumer smoke (and the full test
 *                            suite on a push to master)
 *   test-files=<list>        space-separated test files a pull request runs;
 *                            empty skips them
 *   test-all=true|false      the selection is the whole suite, so coverage runs
 *   bench-files=<list>       space-separated bench files to gate; empty skips them
 *   control-files=<list>     unaffected bench files that measure runner drift
 *   base-bench-files=<list>  the same files at their base paths; empty if none
 *                            of the gated files exists in the base
 *
 * Usage: node scripts/ci-scope.mjs <base-sha> <head-sha>
 * With no usable base (a new branch, a force push), everything runs.
 */

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { affectedFiles } from './affected-files.mjs';
import { affectedBenchmarkFiles } from './check-bench-regression.mjs';

// Files that no package test, bench or packed consumer reads. The docs site
// has its own build in the "Build, Package & Size Check" job.
const PACKAGE_IRRELEVANT = [
  /^apps\//,
  /^skills\//,
  /^docs\//,
  /^\.changeset\//,
  /^\.claude\//,
  /\.mdx?$/,
];

// The packed consumer builds a Next.js app with the StyleX config from this file.
const PACKAGE_RELEVANT_DOCS = ['skills/matix-migrate/references/01-setup-stylex.md'];

export function needsPackageChecks(changedFiles) {
  return changedFiles.some(
    (file) =>
      PACKAGE_RELEVANT_DOCS.includes(file) ||
      !PACKAGE_IRRELEVANT.some((pattern) => pattern.test(file)),
  );
}

// A change here can change the result of any test.
const SHARED_TEST_INPUTS = new Set([
  '.github/workflows/ci.yml',
  'bun.lock',
  'package.json',
  'scripts/affected-files.mjs',
  'scripts/ci-scope.mjs',
  'tsconfig.json',
  'vitest.config.ts',
  'vitest.setup.ts',
  'vitest.stylex-plugin.ts',
]);

export function isSharedTestInput(file) {
  return SHARED_TEST_INPUTS.has(file) || file.startsWith('tooling/');
}

// test-stylex.ts compiles a `*.styles.ts` file that the test names by path,
// next to the test, and inlines the token constants.
const STYLEX_TEST_HELPER = 'packages/components/src/test-stylex.ts';

export function testReadsOf(reader, testFile) {
  if (reader !== STYLEX_TEST_HELPER) return undefined;
  return [`${path.posix.dirname(testFile)}/`, 'packages/tokens/src/', 'packages/core/src/'];
}

// Simple components with 3 stable benchmarks each (rme under 0.5% locally).
// A scoped run takes the first CONTROL_COUNT that the diff does not reach.
const CONTROL_CANDIDATES = [
  'packages/components/src/skeleton/skeleton.bench.tsx',
  'packages/components/src/card/card.bench.tsx',
  'packages/components/src/avatar/avatar.bench.tsx',
  'packages/components/src/progress/progress.bench.tsx',
  'packages/components/src/badge/badge.bench.tsx',
  'packages/components/src/code/code.bench.tsx',
];
const CONTROL_COUNT = 3;

/**
 * A full-suite run needs no controls: most of its benchmarks are unchanged,
 * so their median delta measures drift.
 */
export function pickControlFiles(benchFiles, selected) {
  if (selected.length === 0 || selected.length === benchFiles.length) return [];
  const available = new Set(benchFiles);
  return CONTROL_CANDIDATES.filter((file) => available.has(file) && !selected.includes(file)).slice(
    0,
    CONTROL_COUNT,
  );
}

/**
 * Maps head paths to base paths, so a moved bench file still has a base.
 * Returns [] when no gated file exists in the base: there is nothing to compare.
 */
export function baseBenchFiles(gated, controls, renames, baseTracked) {
  const toBase = (file) => renames.get(file) ?? file;
  const inBase = (file) => baseTracked.has(toBase(file));
  if (!gated.some(inBase)) return [];
  return [...gated, ...controls].filter(inBase).map(toBase);
}

function gitRaw(...args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function git(...args) {
  return gitRaw(...args)
    .split('\n')
    .filter(Boolean);
}

/**
 * True when a package manifest change only adds `exports` subpaths or bumps
 * `version`. A new subpath changes no existing import, and a file that
 * imports it is itself in the diff. Tests and benchmarks never read `version`.
 */
export function isInertManifestChange(baseManifest, headManifest) {
  const {
    exports: baseExports = {},
    version: _baseVersion,
    ...baseRest
  } = JSON.parse(baseManifest);
  const {
    exports: headExports = {},
    version: _headVersion,
    ...headRest
  } = JSON.parse(headManifest);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  return (
    same(baseRest, headRest) &&
    Object.keys(baseExports).every((key) => same(baseExports[key], headExports[key]))
  );
}

/** Reads every file under packages/ at `sha` with one git process. */
function readPackageSources(sha, trackedFiles) {
  const files = [...trackedFiles].filter((file) => file.startsWith('packages/'));
  const output = execFileSync('git', ['cat-file', '--batch'], {
    input: files.map((file) => `${sha}:${file}`).join('\n'),
    maxBuffer: 256 * 1024 * 1024,
  });
  const sources = new Map();
  let offset = 0;
  for (const file of files) {
    const headerEnd = output.indexOf(10, offset);
    const size = Number(output.toString('utf8', offset, headerEnd).split(' ')[2]);
    sources.set(file, output.toString('utf8', headerEnd + 1, headerEnd + 1 + size));
    offset = headerEnd + 1 + size + 1;
  }
  return sources;
}

export function scope(baseSha, headSha) {
  const trackedFiles = new Set(git('ls-tree', '-r', '--name-only', headSha));
  const benchFiles = [...trackedFiles].filter((file) => /\.bench\.tsx?$/.test(file));
  const testFiles = [...trackedFiles].filter((file) =>
    /^packages\/[^/]+\/src\/.*\.test\.tsx?$/.test(file),
  );

  let changedFiles;
  try {
    // A rename must list the old path too: moving a shared input away is a
    // change to that input.
    changedFiles = git('diff', '--name-only', '--no-renames', baseSha, headSha);
  } catch {
    return {
      packages: true,
      testFiles: testFiles.sort(),
      testAll: true,
      benchFiles: benchFiles.sort(),
      controlFiles: [],
      baseFiles: [],
    };
  }

  const sources = readPackageSources(headSha, trackedFiles);
  const readSource = (file) => sources.get(file) ?? gitRaw('show', `${headSha}:${file}`);

  const graphChanges = changedFiles.filter((file) => {
    if (!/^packages\/[^/]+\/package\.json$/.test(file) || !trackedFiles.has(file)) return true;
    try {
      return !isInertManifestChange(gitRaw('show', `${baseSha}:${file}`), readSource(file));
    } catch {
      return true;
    }
  });
  const selectedTests = affectedFiles(testFiles, graphChanges, trackedFiles, readSource, {
    isShared: isSharedTestInput,
    readsOf: testReadsOf,
  });
  const selected = affectedBenchmarkFiles(graphChanges, benchFiles, trackedFiles, readSource);
  const controlFiles = pickControlFiles(benchFiles, selected);

  const renames = new Map();
  for (const line of git('diff', '--name-status', '-M', '--diff-filter=R', baseSha, headSha)) {
    const [, from, to] = line.split('\t');
    renames.set(to, from);
  }
  const baseTracked = new Set(git('ls-tree', '-r', '--name-only', baseSha));

  const packages = needsPackageChecks(changedFiles);
  return {
    packages,
    testFiles: packages ? selectedTests : [],
    testAll: selectedTests.length === testFiles.length,
    benchFiles: selected,
    controlFiles,
    baseFiles: baseBenchFiles(selected, controlFiles, renames, baseTracked),
  };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const [baseSha, headSha = 'HEAD'] = process.argv.slice(2);
  const result = scope(baseSha, headSha);
  console.log(`packages=${result.packages}`);
  console.log(`test-files=${result.testFiles.join(' ')}`);
  console.log(`test-all=${result.testAll}`);
  console.log(`bench-files=${result.benchFiles.join(' ')}`);
  console.log(`control-files=${result.controlFiles.join(' ')}`);
  console.log(`base-bench-files=${result.baseFiles.join(' ')}`);
}
