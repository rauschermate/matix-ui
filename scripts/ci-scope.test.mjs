#!/usr/bin/env node

/**
 * Plain-node assertion tests for scripts/ci-scope.mjs:
 *
 *   node scripts/ci-scope.test.mjs
 */

import assert from 'node:assert/strict';
import { baseBenchFiles, needsPackageChecks, pickControlFiles } from './ci-scope.mjs';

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

console.log('ci-scope tests passed');
