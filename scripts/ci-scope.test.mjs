#!/usr/bin/env node

/**
 * Plain-node assertion tests for scripts/ci-scope.mjs:
 *
 *   node scripts/ci-scope.test.mjs
 */

import assert from 'node:assert/strict';
import { needsPackageChecks } from './ci-scope.mjs';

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

console.log('ci-scope tests passed');
