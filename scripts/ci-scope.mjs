#!/usr/bin/env node

/**
 * Decides which CI jobs a diff needs. Prints `key=value` lines for
 * $GITHUB_OUTPUT:
 *
 *   packages=true|false   run the package tests and the packed-consumer smoke
 *   bench-files=<list>    space-separated bench files to run; empty skips them
 *
 * Usage: node scripts/ci-scope.mjs <base-sha> <head-sha>
 * With no usable base (a new branch, a force push), everything runs.
 */

import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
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

export function needsPackageChecks(changedFiles) {
  return changedFiles.some((file) => !PACKAGE_IRRELEVANT.some((pattern) => pattern.test(file)));
}

function gitRaw(...args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function git(...args) {
  return gitRaw(...args).split('\n').filter(Boolean);
}

export function scope(baseSha, headSha) {
  const trackedFiles = new Set(git('ls-tree', '-r', '--name-only', headSha));
  const benchFiles = [...trackedFiles].filter((file) => /\.bench\.tsx?$/.test(file));

  let changedFiles;
  try {
    // A rename must list the old path too: moving a shared input away is a
    // change to that input.
    changedFiles = git('diff', '--name-only', '--no-renames', baseSha, headSha);
  } catch {
    return { packages: true, benchFiles: benchFiles.sort() };
  }

  const readSource = (file) => gitRaw('show', `${headSha}:${file}`);
  return {
    packages: needsPackageChecks(changedFiles),
    benchFiles: affectedBenchmarkFiles(changedFiles, benchFiles, trackedFiles, readSource),
  };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const [baseSha, headSha = 'HEAD'] = process.argv.slice(2);
  const result = scope(baseSha, headSha);
  console.log(`packages=${result.packages}`);
  console.log(`bench-files=${result.benchFiles.join(' ')}`);
}
