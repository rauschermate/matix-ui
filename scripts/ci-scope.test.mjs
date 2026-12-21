#!/usr/bin/env node

/**
 * Plain-node assertion tests for scripts/ci-scope.mjs:
 *
 *   node scripts/ci-scope.test.mjs
 */

import assert from 'node:assert/strict';
import { affectedFiles } from './affected-files.mjs';
import {
  baseBenchFiles,
  isSharedTestInput,
  needsPackageChecks,
  isInertManifestChange,
  pickControlFiles,
  testReadsOf,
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

for (const file of ['bun.lock', 'vitest.setup.ts', 'tooling/build/stylex-resolution.cjs']) {
  assert.equal(isSharedTestInput(file), true);
}
for (const file of ['packages/tokens/src/colors.stylex.ts', 'apps/web/package.json']) {
  assert.equal(isSharedTestInput(file), false);
}

const HELPER = 'packages/components/src/test-stylex.ts';
assert.deepEqual(testReadsOf(HELPER, 'packages/components/src/dialog/dialog.test.tsx'), [
  'packages/components/src/dialog/',
  'packages/tokens/src/',
  'packages/core/src/',
]);
assert.equal(
  testReadsOf('packages/cli/src/registry.ts', 'packages/cli/src/plan.test.ts'),
  undefined,
);

const SOURCES = {
  'packages/components/package.json': JSON.stringify({ name: '@matixui/components' }),
  [HELPER]: "import { readFileSync } from 'node:fs';",
  'packages/components/src/dialog/dialog.test.tsx':
    "import { stylexRules } from '../test-stylex';\nimport { Dialog } from './dialog';",
  'packages/components/src/dialog/dialog.tsx': '',
  'packages/components/src/dialog/dialog.styles.ts': '',
  'packages/components/src/badge/badge.test.tsx': "import { Badge } from './badge';",
  'packages/components/src/badge/badge.tsx': '',
};
const TESTS = Object.keys(SOURCES).filter((file) => file.endsWith('.test.tsx'));
const DIALOG_TEST = 'packages/components/src/dialog/dialog.test.tsx';
const BADGE_TEST = 'packages/components/src/badge/badge.test.tsx';
const affectedTests = (changed) =>
  affectedFiles(TESTS, changed, new Set(Object.keys(SOURCES)), (file) => SOURCES[file], {
    isShared: isSharedTestInput,
    readsOf: testReadsOf,
  });

// The styles file is read by path, not imported.
assert.deepEqual(affectedTests(['packages/components/src/dialog/dialog.styles.ts']), [DIALOG_TEST]);
assert.deepEqual(affectedTests(['packages/tokens/src/hooks.stylex.ts']), [DIALOG_TEST]);
assert.deepEqual(affectedTests(['packages/components/src/badge/badge.tsx']), [BADGE_TEST]);
assert.deepEqual(affectedTests(['apps/web/src/app/page.tsx']), []);
// Tests run against dist/, so a build config change reaches every test of the package.
assert.deepEqual(affectedTests(['packages/components/tsdown.config.ts']), [
  BADGE_TEST,
  DIALOG_TEST,
]);
assert.deepEqual(affectedTests(['vitest.setup.ts']), [BADGE_TEST, DIALOG_TEST]);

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

console.log('ci-scope tests passed');
