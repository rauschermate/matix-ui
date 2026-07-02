#!/usr/bin/env node

/**
 * Plain-node assertion tests for scripts/check-bench-regression.mjs.
 * Not part of the vitest suite (that's scoped to packages/*\/src) — run
 * directly:
 *
 *   node scripts/check-bench-regression.test.mjs
 *   bun run bench:check:test
 */

import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { compareBenchmarks, formatReport } from './check-bench-regression.mjs';

const SCRIPT = fileURLToPath(new URL('./check-bench-regression.mjs', import.meta.url));

function report(benchmarks, file = 'button/button.bench.tsx') {
  return {
    files: [
      {
        filepath: `/repo/packages/components/src/${file}`,
        groups: [
          {
            fullName: `packages/components/src/${file} > Button SSR benchmark`,
            benchmarks,
          },
        ],
      },
    ],
  };
}

/**
 * Benchmark fixture. By default it models a tight, consistent measurement:
 * median tracks the mean and the CI half-width (moe) is 1% of the mean —
 * so mean movements are significant and median-corroborated unless a test
 * overrides `median` or `moe` to simulate noise.
 */
function bench(name, mean, overrides = {}) {
  return {
    name,
    mean,
    median: mean,
    moe: mean * 0.01,
    hz: 1 / mean,
    ...overrides,
  };
}

let failures = 0;
function test(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (err) {
    failures++;
    console.error(`not ok - ${name}`);
    console.error(err);
  }
}

// --- compareBenchmarks() unit tests -----------------------------------

test('no regression: head faster than base passes', () => {
  const base = report([bench('render', 0.5)]);
  const head = report([bench('render', 0.4)]);
  const { regressions } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 0);
});

test('no regression: head within 10% of base passes', () => {
  const base = report([bench('render', 1.0)]);
  const head = report([bench('render', 1.05)]);
  const { regressions } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 0);
});

test('significant, median-corroborated >10% regression fails', () => {
  const base = report([bench('render', 1.0)]);
  const head = report([bench('render', 1.2)]); // +20% mean & median, tiny moe
  const { regressions } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 1);
  assert.equal(
    regressions[0].key,
    'packages/components/src/button/button.bench.tsx > Button SSR benchmark > render',
  );
});

test('tight small-variance >10% regression on a fast bench fails', () => {
  const base = report([bench('render', 0.2, { moe: 0.002 })]);
  const head = report([bench('render', 0.24, { moe: 0.002 })]); // +20%, +0.04ms, rme 1%
  const { regressions } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 1);
});

test('large but statistically insignificant delta passes (CI overlap)', () => {
  // +30% mean, but the head pass was disturbed: its 95% CI half-width is
  // 20% of the mean, so k-scaled intervals overlap.
  const base = report([bench('render', 1.0, { moe: 0.05 })]);
  const head = report([bench('render', 1.3, { median: 1.3, moe: 0.26 })]);
  const { regressions, results } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 0);
  assert.deepEqual(results[0].noise, ['within CI overlap']);
});

test('tail-noise mean spike with a stable median passes (median corroboration)', () => {
  // GC-burst pattern seen on identical code: mean +30%, median flat.
  const base = report([bench('render', 0.1, { median: 0.08 })]);
  const head = report([bench('render', 0.13, { median: 0.082 })]); // median +2.5%
  const { regressions, results } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 0);
  assert.ok(results[0].noise.includes('median stable'));
});

test('noise guard: >10% relative but sub-floor absolute delta on a sub-ms bench passes', () => {
  const base = report([bench('render', 0.01)]);
  const head = report([bench('render', 0.013)]); // +30%, +0.003ms (< 0.02ms floor)
  const { regressions, results } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 0);
  assert.ok(results[0].noise.includes('below absolute floor'));
});

test('floor does not mask a real regression once absolute delta clears it', () => {
  const base = report([bench('render', 0.1)]);
  const head = report([bench('render', 0.13)]); // +30%, +0.03ms (>= floor)
  const { regressions } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 1);
});

test('reports missing median/moe (v1-style fixtures) degrade to the practical gate', () => {
  const base = report([{ name: 'render', mean: 1.0, hz: 1 }]);
  const head = report([{ name: 'render', mean: 1.5, hz: 1 / 1.5 }]);
  const { regressions } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 1);
});

test('new benchmarks in head (no base counterpart) are reported, not flagged as regressions', () => {
  const base = report([bench('render', 1.0)]);
  const head = report([bench('render', 1.0), bench('render twice', 2.0)]);
  const { regressions, results } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 0);
  assert.ok(results.some((r) => r.status === 'new' && r.key.endsWith('render twice')));
});

test('removed benchmarks (in base, gone from head) are reported, not flagged', () => {
  const base = report([bench('render', 1.0), bench('render twice', 2.0)]);
  const head = report([bench('render', 1.0)]);
  const { regressions, results } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 0);
  assert.ok(results.some((r) => r.status === 'removed'));
});

test('formatReport lists regressions by key and labels noise', () => {
  const base = report([bench('render', 1.0)]);
  const head = report([bench('render', 1.5)]);
  const text = formatReport(compareBenchmarks(base, head));
  assert.match(text, /REGRESSION/);
  assert.match(text, /1 benchmark\(s\) regressed/);

  const noisyHead = report([bench('render', 1.5, { median: 1.0 })]);
  const noisyText = formatReport(compareBenchmarks(base, noisyHead));
  assert.match(noisyText, /\[noise\]/);
  assert.match(noisyText, /median stable/);
});

// --- CLI integration tests (exit codes + override behavior) -----------

const tmpDir = mkdtempSync(join(tmpdir(), 'bench-check-'));

function writeReport(name, data) {
  const path = join(tmpDir, name);
  writeFileSync(path, JSON.stringify(data));
  return path;
}

function runCli(baseFile, headFile, env = {}) {
  return spawnSync(process.execPath, [SCRIPT, baseFile, headFile], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}

test('CLI exits 0 when there is no regression', () => {
  const base = writeReport('base-ok.json', report([bench('render', 1.0)]));
  const head = writeReport('head-ok.json', report([bench('render', 1.0)]));
  const result = runCli(base, head);
  assert.equal(result.status, 0);
});

test('CLI exits 1 on a real regression', () => {
  const base = writeReport('base-regress.json', report([bench('render', 1.0)]));
  const head = writeReport('head-regress.json', report([bench('render', 1.5)]));
  const result = runCli(base, head, { BENCH_SKIP: '', BENCH_REGRESSION_OK: '' });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /REGRESSION/);
});

test('CLI exits 0 on a tail-noise mean spike (stable median)', () => {
  const base = writeReport('base-noise.json', report([bench('render', 0.1, { median: 0.08 })]));
  const head = writeReport('head-noise.json', report([bench('render', 0.14, { median: 0.081 })]));
  const result = runCli(base, head);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /\[noise\]/);
});

test('CLI exits 0 with BENCH_SKIP=1 override even on a real regression, but still prints it', () => {
  const base = writeReport('base-override.json', report([bench('render', 1.0)]));
  const head = writeReport('head-override.json', report([bench('render', 1.5)]));
  const result = runCli(base, head, { BENCH_SKIP: '1' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /REGRESSION/);
  assert.match(result.stdout, /Override active/);
});

test('CLI exits 0 with BENCH_REGRESSION_OK=1 override (bench-regression-ok label)', () => {
  const base = writeReport('base-label.json', report([bench('render', 1.0)]));
  const head = writeReport('head-label.json', report([bench('render', 1.5)]));
  const result = runCli(base, head, { BENCH_REGRESSION_OK: '1' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Override active/);
});

rmSync(tmpDir, { recursive: true, force: true });

if (failures > 0) {
  console.error(`\n${failures} test(s) failed.`);
  process.exit(1);
}
console.log('\nAll check-bench-regression tests passed.');
