#!/usr/bin/env node

/**
 * Plain-node assertion tests for scripts/ci-scope.mjs:
 *
 *   node scripts/ci-scope.test.mjs
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { isSharedInput } from './affected-files.mjs';
import {
  baseBenchFiles,
  needsPackageChecks,
  isInertManifestChange,
  pickControlFiles,
  scope,
} from './ci-scope.mjs';

assert.equal(needsPackageChecks(['apps/web/src/app/page.tsx', 'apps/web/package.json']), false);
assert.equal(needsPackageChecks(['skills/matix/SKILL.md', '.changeset/x.md', 'README.md']), false);
assert.equal(needsPackageChecks(['packages/components/src/badge/badge.mdx']), false);
assert.equal(needsPackageChecks(['docs/roadmap.md', '.claude/skills/x/SKILL.md']), false);
assert.equal(needsPackageChecks([]), false);

assert.equal(needsPackageChecks(['apps/web/src/app/page.tsx', 'bun.lock']), true);
assert.equal(needsPackageChecks(['packages/charts/src/internal/chart.styles.ts']), true);
assert.equal(needsPackageChecks(['scripts/smoke-test-packages.mjs']), true);
assert.equal(needsPackageChecks(['.github/workflows/ci.yml']), true);
assert.equal(needsPackageChecks(['vitest.setup.ts']), true);
assert.equal(needsPackageChecks(['skills/matix-migrate/references/01-setup-stylex.md']), true);

const SKELETON = 'packages/components/src/skeleton/skeleton.bench.tsx';
const CARD = 'packages/components/src/card/card.bench.tsx';
const AVATAR = 'packages/components/src/avatar/avatar.bench.tsx';
const PROGRESS = 'packages/components/src/progress/progress.bench.tsx';
const INPUT = 'packages/components/src/input/input.bench.tsx';
const ALL = [SKELETON, CARD, AVATAR, PROGRESS, INPUT];

assert.deepEqual(pickControlFiles(ALL, [INPUT]), [SKELETON, CARD, AVATAR]);
assert.deepEqual(pickControlFiles(ALL, [CARD, INPUT]), [SKELETON, AVATAR, PROGRESS]);
assert.deepEqual(pickControlFiles(ALL, []), []);
assert.deepEqual(pickControlFiles(ALL, ALL), []);

const MOVED = 'packages/components/src/input/input.ssr.bench.tsx';
const base = new Set([SKELETON, CARD, INPUT]);
assert.deepEqual(baseBenchFiles([INPUT], [SKELETON, CARD], new Map(), base), [
  INPUT,
  SKELETON,
  CARD,
]);
assert.deepEqual(baseBenchFiles([MOVED], [SKELETON], new Map([[MOVED, INPUT]]), base), [
  INPUT,
  SKELETON,
]);
assert.deepEqual(baseBenchFiles([MOVED], [SKELETON], new Map(), base), []);

for (const file of [
  'bun.lock',
  'vitest.setup.ts',
  'tooling/build/stylex-resolution.cjs',
  'turbo.json',
  'bunfig.toml',
]) {
  assert.equal(isSharedInput(file), true);
}
for (const file of [
  'packages/tokens/src/colors.stylex.ts',
  'apps/web/package.json',
  'scripts/check-bundle-size.mjs',
]) {
  assert.equal(isSharedInput(file), false);
}

const manifest = (fields) => JSON.stringify({ name: '@matixui/components', ...fields });
const BUTTON = { './button': { import: './dist/button/index.js' } };
const CHAT = { './chat': { import: './dist/chat/index.js' } };
assert.equal(
  isInertManifestChange(
    manifest({ exports: BUTTON }),
    manifest({ exports: { ...BUTTON, ...CHAT } }),
  ),
  true,
);
assert.equal(
  isInertManifestChange(
    manifest({ exports: { ...BUTTON, ...CHAT } }),
    manifest({ exports: BUTTON }),
  ),
  false,
);
assert.equal(
  isInertManifestChange(
    manifest({ exports: BUTTON }),
    manifest({ exports: { './button': { import: './dist/b.js' } } }),
  ),
  false,
);
assert.equal(
  isInertManifestChange(manifest({ version: '1.0.0' }), manifest({ version: '1.1.0' })),
  true,
);
assert.equal(
  isInertManifestChange(
    manifest({ peerDependencies: { react: '^18' } }),
    manifest({ peerDependencies: { react: '^19' } }),
  ),
  false,
);

// scope() against a real git repo.
const repo = mkdtempSync(path.join(tmpdir(), 'ci-scope-'));
const startDir = process.cwd();
const git = (...args) =>
  execFileSync(
    'git',
    ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args],
    { cwd: repo, encoding: 'utf8' },
  ).trim();
const write = (files) => {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
    writeFileSync(path.join(repo, file), content);
  }
};
const commit = () => {
  git('add', '-A');
  git('commit', '-qm', 'x');
  return git('rev-parse', 'HEAD');
};
try {
  process.chdir(repo);
  git('init', '-q');
  const A = 'packages/components/src/a/a.bench.ts';
  const B = 'packages/components/src/b/b.bench.ts';
  const C = 'packages/components/src/c/c.bench.ts';
  const D = 'packages/components/src/d/d.bench.ts';
  const E = 'packages/components/src/é/é.bench.ts';
  write({
    'packages/tokens/package.json': JSON.stringify({
      name: '@matixui/tokens',
      exports: { './x': { import: './dist/x.js' } },
    }),
    // Multi-byte text checks the byte offsets of the batch reader.
    'packages/tokens/src/x.ts': "export const x = '… é 漢字';\n",
    [A]: "import '@matixui/tokens/x';\n",
    [B]: "const b = await import('./b');\n",
    'packages/components/src/b/b.ts': 'export const b = 1;\n',
    [C]: "const styles = require.resolve('../b/b.ts');\n",
    [D]: "import { readFileSync } from 'node:fs';\n",
  });
  const base = commit();
  const benchesFor = (change) => {
    git('checkout', '-q', base);
    change();
    return scope(base, commit()).benchFiles;
  };

  // D reads the file system, so it runs for every package change.
  assert.deepEqual(
    benchesFor(() => write({ 'packages/tokens/src/x.ts': 'export const x = 2;\n' })),
    [A, D],
  );
  // Benchmarks load the built tokens package.
  assert.deepEqual(
    benchesFor(() => write({ 'packages/tokens/tsdown.config.ts': '' })),
    [A, D],
  );
  assert.deepEqual(
    benchesFor(() => write({ 'packages/components/src/b/b.ts': '' })),
    [B, C, D],
  );
  assert.deepEqual(
    benchesFor(() => write({ [E]: '' })),
    [D, E],
  );
  for (const file of ['bunfig.toml', 'vitest.config.ts', 'package.json']) {
    assert.deepEqual(
      benchesFor(() => write({ [file]: '{}' })),
      [A, B, C, D],
      file,
    );
  }

  // A rename must count as a change to the old path too.
  git('checkout', '-q', base);
  write({ 'tooling/t.cjs': 'module.exports = 1;\n' });
  const withTooling = commit();
  mkdirSync(path.join(repo, 'docs'), { recursive: true });
  renameSync(path.join(repo, 'tooling/t.cjs'), path.join(repo, 'docs/t.cjs'));
  assert.deepEqual(scope(withTooling, commit()).benchFiles, [A, B, C, D]);

  git('checkout', '-q', base);
  write({ 'docs/x.md': 'x' });
  const docs = scope(base, commit());
  assert.equal(docs.packages, false);
  assert.deepEqual(docs.benchFiles, []);

  const noBase = scope('0'.repeat(40), base);
  assert.equal(noBase.packages, true);
  assert.deepEqual(noBase.benchFiles, [A, B, C, D]);
} finally {
  process.chdir(startDir);
  rmSync(repo, { recursive: true, force: true });
}

console.log('ci-scope tests passed');
