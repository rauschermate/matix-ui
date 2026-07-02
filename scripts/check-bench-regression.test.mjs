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

function bench(name, mean, hz = 1 / mean) {
  return { name, mean, hz };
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

test('regression: >10% relative with meaningful absolute delta fails', () => {
  const base = report([bench('render', 1.0)]);
  const head = report([bench('render', 1.2)]); // +20%, +0.2ms
  const { regressions } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 1);
  assert.equal(
    regressions[0].key,
    'packages/components/src/button/button.bench.tsx > Button SSR benchmark > render',
  );
});

test('noise guard: >10% relative but sub-floor absolute delta on a sub-ms bench passes', () => {
  const base = report([bench('render', 0.01)]);
  const head = report([bench('render', 0.013)]); // +30% relative, +0.003ms absolute (< 0.02ms floor)
  const { regressions } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 0);
});

test('noise guard does not mask a real regression once absolute delta clears the floor', () => {
  const base = report([bench('render', 0.1)]);
  const head = report([bench('render', 0.13)]); // +30% relative, +0.03ms absolute (>= 0.02ms floor)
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

test('formatReport lists regressions by key', () => {
  const base = report([bench('render', 1.0)]);
  const head = report([bench('render', 1.5)]);
  const result = compareBenchmarks(base, head);
  const text = formatReport(result);
  assert.match(text, /REGRESSION/);
  assert.match(text, /1 benchmark\(s\) regressed/);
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

test('CLI exits 0 on noise-guard case (tiny absolute delta on sub-ms bench)', () => {
  const base = writeReport('base-noise.json', report([bench('render', 0.01)]));
  const head = writeReport('head-noise.json', report([bench('render', 0.013)]));
  const result = runCli(base, head);
  assert.equal(result.status, 0);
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
