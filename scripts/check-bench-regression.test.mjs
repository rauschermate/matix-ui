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
import {
  compareBenchmarks,
  confirmRegressions,
  affectedBenchmarkFiles,
  formatReport,
} from './check-bench-regression.mjs';

const SCRIPT = fileURLToPath(new URL('./check-bench-regression.mjs', import.meta.url));

function report(benchmarks, file = 'button/button.bench.tsx') {
  return {
    files: [
      {
        filepath: `packages/components/src/${file}`,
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

// --- scoped runs: drift from control benchmarks (v5) ------------------

const GATED = 'packages/components/src/input/input.bench.tsx';
const CONTROL = 'packages/components/src/kbd/kbd.bench.tsx';
const CONTROLS = new Set([CONTROL]);

/** Head mean = base mean * factor, for `gated` affected and `controls` control benchmarks. */
function scopedPair({ gated, gatedFactor, controls, controlFactor }) {
  const side = (gf, cf) => ({
    files: [
      {
        filepath: GATED,
        groups: [
          {
            fullName: 'Input SSR benchmark',
            benchmarks: Array.from({ length: gated }, (_, i) => bench(`input ${i}`, 0.5 * gf)),
          },
        ],
      },
      {
        filepath: CONTROL,
        groups: [
          {
            fullName: 'Kbd SSR benchmark',
            benchmarks: Array.from({ length: controls }, (_, i) => bench(`kbd ${i}`, 0.5 * cf)),
          },
        ],
      },
    ],
  });
  return { base: side(1, 1), head: side(gatedFactor, controlFactor) };
}

test('a slowdown of every affected benchmark is not divided out as drift', () => {
  const { base, head } = scopedPair({ gated: 10, gatedFactor: 1.3, controls: 8, controlFactor: 1 });
  const comparison = compareBenchmarks(base, head, { controlFiles: CONTROLS });
  assert.equal(comparison.driftSource, 'controls');
  assert.ok(Math.abs(comparison.meanDriftPct) < 1e-9);
  assert.equal(comparison.regressions.length, 10);
  assert.equal(comparison.results.filter((r) => r.status === 'control').length, 8);
  assert.match(formatReport(comparison), /Runner drift from 8 control benchmark/);
});

test('control drift adjusts the affected benchmarks, without global drift', () => {
  const { base, head } = scopedPair({
    gated: 4,
    gatedFactor: 1.2,
    controls: 8,
    controlFactor: 1.2,
  });
  const comparison = compareBenchmarks(base, head, { controlFiles: CONTROLS });
  assert.ok(Math.abs(comparison.meanDriftPct - 20) < 1e-9);
  assert.equal(comparison.globalDrift, false);
  assert.equal(comparison.regressions.length, 0);
});

test('a regression on top of control drift is still flagged', () => {
  const { base, head } = scopedPair({
    gated: 4,
    gatedFactor: 1.35,
    controls: 8,
    controlFactor: 1.08,
  });
  const comparison = compareBenchmarks(base, head, { controlFiles: CONTROLS });
  assert.equal(comparison.regressions.length, 4);
});

test('too few controls turn drift normalization off', () => {
  const { base, head } = scopedPair({ gated: 10, gatedFactor: 1.3, controls: 2, controlFactor: 1 });
  const comparison = compareBenchmarks(base, head, { controlFiles: CONTROLS });
  assert.equal(comparison.driftApplied, false);
  assert.equal(comparison.regressions.length, 10);
  assert.match(formatReport(comparison), /too few to estimate drift/);
});

// --- suite-wide drift normalization (v3) -------------------------------

/** Suite of `count` benches; head mean = base mean * factorFor(i). */
function suitePair(count, baseMean, factorFor) {
  const base = report(Array.from({ length: count }, (_, i) => bench(`render ${i}`, baseMean)));
  const head = report(
    Array.from({ length: count }, (_, i) => bench(`render ${i}`, baseMean * factorFor(i))),
  );
  return { base, head };
}

test('uniform runner drift with two raw-outliers passes when drift-adjusted', () => {
  // PR #10 pattern (scaled under the global threshold): whole suite drifts
  // +8%, two benches spike to +18% raw — over every v2 gate, but only ~+9%
  // once the suite drift is divided out.
  const { base, head } = suitePair(10, 0.5, (i) => (i < 8 ? 1.08 : 1.18));
  const { regressions, results, driftApplied, meanDriftPct, globalDrift } = compareBenchmarks(
    base,
    head,
  );
  assert.equal(driftApplied, true);
  assert.ok(Math.abs(meanDriftPct - 8) < 1e-9);
  assert.equal(globalDrift, false);
  assert.equal(regressions.length, 0);
  const outlier = results.find((r) => r.key.endsWith('render 9'));
  assert.deepEqual(outlier.noise, ['suite drift']);
});

test('genuine global slowdown is flagged as [GLOBAL DRIFT], not normalized away', () => {
  const { base, head } = suitePair(10, 0.5, () => 1.2); // everything +20%
  const comparison = compareBenchmarks(base, head);
  assert.equal(comparison.globalDrift, true);
  assert.equal(comparison.regressions.length, 0); // adjusted deltas are ~0
  assert.match(formatReport(comparison), /GLOBAL DRIFT/);
  assert.match(formatReport(comparison), /Suite drift/);
});

test('real single-bench regression on top of mild drift is still flagged', () => {
  const { base, head } = suitePair(10, 0.5, (i) => (i === 9 ? 1.3 : 1.05));
  const { regressions, globalDrift } = compareBenchmarks(base, head);
  assert.equal(globalDrift, false);
  assert.equal(regressions.length, 1);
  assert.ok(regressions[0].key.endsWith('render 9'));
});

test('negative drift (runner sped up) unmasks a regression that looks flat raw', () => {
  // Suite got 15% faster; one bench stayed flat — relative to the suite
  // it regressed ~+18%.
  const { base, head } = suitePair(10, 0.5, (i) => (i === 9 ? 1.0 : 0.85));
  const { regressions } = compareBenchmarks(base, head);
  assert.equal(regressions.length, 1);
  assert.ok(regressions[0].key.endsWith('render 9'));
});

test('drift normalization stays off below the minimum suite size', () => {
  const { base, head } = suitePair(2, 0.5, () => 1.2);
  const { regressions, driftApplied, globalDrift } = compareBenchmarks(base, head);
  assert.equal(driftApplied, false);
  assert.equal(globalDrift, false);
  assert.equal(regressions.length, 2); // v2 behavior: both flagged
});

// --- CLI integration tests (exit codes + override behavior) -----------

const tmpDir = mkdtempSync(join(tmpdir(), 'bench-check-'));

function writeReport(name, data) {
  const path = join(tmpDir, name);
  writeFileSync(path, JSON.stringify(data));
  return path;
}

function runCli(...args) {
  const env = typeof args.at(-1) === 'object' && !Array.isArray(args.at(-1)) ? args.pop() : {};
  return spawnSync(process.execPath, [SCRIPT, ...args], {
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

test('CLI exits 1 on global drift with a distinct message', () => {
  const { base, head } = suitePair(10, 0.5, () => 1.25);
  const baseFile = writeReport('base-global.json', base);
  const headFile = writeReport('head-global.json', head);
  const result = runCli(baseFile, headFile, { BENCH_SKIP: '', BENCH_REGRESSION_OK: '' });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /GLOBAL DRIFT/);
  assert.match(result.stderr, /suite-wide slowdown/);
});

test('CLI exits 0 on global drift with the label override, but still prints it', () => {
  const { base, head } = suitePair(10, 0.5, () => 1.25);
  const baseFile = writeReport('base-global-ok.json', base);
  const headFile = writeReport('head-global-ok.json', head);
  const result = runCli(baseFile, headFile, { BENCH_REGRESSION_OK: '1' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /GLOBAL DRIFT/);
  assert.match(result.stdout, /Override active/);
});

test('CLI reads BENCH_CONTROL_FILES and fails a scoped slowdown', () => {
  const { base, head } = scopedPair({ gated: 10, gatedFactor: 1.3, controls: 8, controlFactor: 1 });
  const baseFile = writeReport('base-scoped.json', base);
  const headFile = writeReport('head-scoped.json', head);
  const env = { BENCH_SKIP: '', BENCH_REGRESSION_OK: '' };
  const result = runCli(baseFile, headFile, { ...env, BENCH_CONTROL_FILES: CONTROL });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /\[REGRESSION\] Input SSR benchmark/);
  assert.match(result.stdout, /\[control\] {4}Kbd SSR benchmark/);
});

// --- confirmRegressions() — two-run agreement -------------------------

const regressed = (mean = 1.5) =>
  compareBenchmarks(report([bench('render', 1.0)]), report([bench('render', mean)]));
const clean = () =>
  compareBenchmarks(report([bench('render', 1.0)]), report([bench('render', 1.0)]));

test('a single pass is unchanged: its regressions stand on their own', () => {
  const verdict = confirmRegressions([regressed()]);
  assert.equal(verdict.passes, 1);
  assert.equal(verdict.confirmed.length, 1);
  assert.equal(verdict.unconfirmed.length, 0);
});

test('a regression in every pass is confirmed', () => {
  const verdict = confirmRegressions([regressed(), regressed(1.6)]);
  assert.equal(verdict.confirmed.length, 1);
  assert.equal(verdict.unconfirmed.length, 0);
});

test('a regression in only the first pass is treated as noise', () => {
  const verdict = confirmRegressions([regressed(), clean()]);
  assert.equal(verdict.confirmed.length, 0);
  assert.equal(verdict.unconfirmed.length, 1);
});

test('a regression appearing only in a later pass is treated as noise', () => {
  const verdict = confirmRegressions([clean(), regressed()]);
  assert.equal(verdict.confirmed.length, 0);
  assert.equal(verdict.unconfirmed.length, 1);
});

test('global drift must reproduce in every pass', () => {
  const drift = { ...clean(), globalDrift: true };
  assert.equal(confirmRegressions([drift, drift]).globalDrift, true);
  assert.equal(confirmRegressions([drift, clean()]).globalDrift, false);
});

test('CLI with two pairs exits 0 when the regression does not reproduce', () => {
  const base1 = writeReport('b1.json', report([bench('render', 1.0)]));
  const head1 = writeReport('h1.json', report([bench('render', 1.5)]));
  const base2 = writeReport('b2.json', report([bench('render', 1.0)]));
  const head2 = writeReport('h2.json', report([bench('render', 1.0)]));
  const result = runCli(base1, head1, base2, head2, { BENCH_SKIP: '', BENCH_REGRESSION_OK: '' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /not reproduced/);
});

test('CLI with two pairs exits 1 when the regression reproduces', () => {
  const base1 = writeReport('b3.json', report([bench('render', 1.0)]));
  const head1 = writeReport('h3.json', report([bench('render', 1.5)]));
  const base2 = writeReport('b4.json', report([bench('render', 1.0)]));
  const head2 = writeReport('h4.json', report([bench('render', 1.6)]));
  const result = runCli(base1, head1, base2, head2, { BENCH_SKIP: '', BENCH_REGRESSION_OK: '' });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /reproduced/);
});

test('CLI rejects an odd number of report files', () => {
  const base = writeReport('b5.json', report([bench('render', 1.0)]));
  const head = writeReport('h5.json', report([bench('render', 1.0)]));
  const result = runCli(base, head, base, { BENCH_SKIP: '', BENCH_REGRESSION_OK: '' });
  assert.equal(result.status, 2);
});

rmSync(tmpDir, { recursive: true, force: true });

// --- import-graph benchmark selection ----------------------------------

const SOURCES = {
  'packages/components/src/button/button.bench.tsx': "import { Button } from './button';",
  'packages/components/src/button/button.tsx':
    "import { styles } from './button.styles';\nimport { Icon } from '../_icons';",
  'packages/components/src/button/button.styles.ts':
    "import { colors } from '@matixui/tokens/colors.stylex';",
  'packages/components/src/_icons/index.tsx': '',
  'packages/components/src/badge/badge.bench.tsx': "import { Badge } from './badge';",
  'packages/components/src/badge/badge.tsx': '',
  'packages/components/src/badge/badge.test.tsx': "import { Badge } from './badge';",
  'packages/charts/src/core/layout.bench.ts': "import { layout } from './layout';",
  'packages/charts/src/core/layout.ts': '',
  'packages/charts/src/internal/chart.styles.ts': '',
  'packages/tokens/package.json': JSON.stringify({
    name: '@matixui/tokens',
    exports: { './colors.stylex': { import: './dist/colors.stylex.js' } },
  }),
  'packages/tokens/src/colors.stylex.ts': '',
  'packages/tokens/src/motion.stylex.ts': '',
  'packages/core/package.json': JSON.stringify({
    name: '@matixui/core',
    exports: { '.': { import: './dist/index.js' } },
  }),
  'packages/core/src/index.ts': '',
  'packages/components/package.json': JSON.stringify({
    name: '@matixui/components',
    exports: { './badge': { import: './dist/badge/index.js' } },
  }),
  'packages/components/src/badge/index.ts': "export * from './badge';",
};
const BENCH_FILES = Object.keys(SOURCES).filter((file) => file.includes('.bench.'));
const ALL_BENCHES = [...BENCH_FILES].sort();

function affected(changedFiles, sources = SOURCES) {
  return affectedBenchmarkFiles(
    changedFiles,
    Object.keys(sources).filter((file) => file.includes('.bench.')),
    new Set(Object.keys(sources)),
    (file) => sources[file],
  );
}

test('a changed component runs only the benchmarks that import it', () => {
  assert.deepEqual(affected(['packages/components/src/badge/badge.tsx']), [
    'packages/components/src/badge/badge.bench.tsx',
  ]);
});

test('a change deep in the import graph reaches the benchmark', () => {
  assert.deepEqual(affected(['packages/components/src/_icons/index.tsx']), [
    'packages/components/src/button/button.bench.tsx',
  ]);
  assert.deepEqual(affected(['packages/components/src/button/button.styles.ts']), [
    'packages/components/src/button/button.bench.tsx',
  ]);
});

test('files outside every benchmark import graph run no benchmarks', () => {
  assert.deepEqual(affected(['packages/components/src/badge/badge.test.tsx']), []);
  assert.deepEqual(affected(['packages/charts/src/internal/chart.styles.ts']), []);
  assert.deepEqual(affected(['packages/components/src/badge/badge.mdx', 'README.md']), []);
  assert.deepEqual(affected(['apps/web/src/app/page.tsx', 'packages/cli/src/index.ts']), []);
});

test('a changed bench file runs itself', () => {
  assert.deepEqual(affected(['packages/charts/src/core/layout.bench.ts']), [
    'packages/charts/src/core/layout.bench.ts',
  ]);
});

test('a token file reaches only the benchmarks that import it', () => {
  assert.deepEqual(affected(['packages/tokens/src/colors.stylex.ts']), [
    'packages/components/src/button/button.bench.tsx',
  ]);
  assert.deepEqual(affected(['packages/tokens/src/motion.stylex.ts']), []);
  assert.deepEqual(affected(['packages/core/src/index.ts']), []);
});

test('shared inputs run every benchmark', () => {
  assert.deepEqual(affected(['tooling/build/stylex-resolution.cjs']), ALL_BENCHES);
  assert.deepEqual(affected(['bun.lock']), ALL_BENCHES);
  assert.deepEqual(affected(['.github/workflows/ci.yml']), ALL_BENCHES);
  assert.deepEqual(affected(['scripts/bench-json-reporter.mjs']), ALL_BENCHES);
  assert.deepEqual(affected(['scripts/ci-scope.mjs']), ALL_BENCHES);
});

test('a build config change reaches the benchmarks that load the built package', () => {
  assert.deepEqual(affected(['packages/tokens/tsdown.config.ts']), [
    'packages/components/src/button/button.bench.tsx',
  ]);
});

test('a package config change runs every benchmark of that package', () => {
  assert.deepEqual(affected(['packages/charts/package.json']), [
    'packages/charts/src/core/layout.bench.ts',
  ]);
});

const BADGE_BENCH = 'packages/components/src/badge/badge.bench.tsx';
const LAYOUT_BENCH = 'packages/charts/src/core/layout.bench.ts';

test('an unresolvable import runs every benchmark that reaches it', () => {
  for (const specifier of ['./missing', '@matixui/components/gone']) {
    const sources = {
      ...SOURCES,
      'packages/components/src/badge/badge.tsx': `import { gone } from '${specifier}';`,
    };
    assert.deepEqual(affected(['packages/charts/src/core/layout.ts'], sources), [
      LAYOUT_BENCH,
      BADGE_BENCH,
    ]);
  }
});

test('an import the scanner cannot follow runs every benchmark that reaches it', () => {
  for (const source of [
    'const m = await import(`./${name}`);',
    "const m = require('./badge');",
    "const all = import.meta.glob('./*.tsx');",
  ]) {
    const sources = { ...SOURCES, 'packages/components/src/badge/badge.tsx': source };
    assert.deepEqual(affected(['packages/charts/src/core/layout.ts'], sources), [
      LAYOUT_BENCH,
      BADGE_BENCH,
    ]);
  }
});

test('a file that reads the file system runs on any package change', () => {
  const sources = {
    ...SOURCES,
    'packages/components/src/badge/badge.tsx': "import { readFileSync } from 'node:fs';",
  };
  assert.deepEqual(affected(['packages/charts/src/core/layout.ts'], sources), [
    LAYOUT_BENCH,
    BADGE_BENCH,
  ]);
  assert.deepEqual(affected(['apps/web/src/app/page.tsx'], sources), []);
});

test('a package-name import resolves through the exports map to the source file', () => {
  const sources = {
    ...SOURCES,
    'packages/charts/src/core/layout.ts': "import { Badge } from '@matixui/components/badge';",
  };
  assert.deepEqual(affected(['packages/components/src/badge/badge.tsx'], sources), [
    LAYOUT_BENCH,
    BADGE_BENCH,
  ]);
  assert.deepEqual(affected(['packages/components/src/kbd/kbd.tsx'], sources), []);
});

if (failures > 0) {
  console.error(`\n${failures} test(s) failed.`);
  process.exit(1);
}
console.log('\nAll check-bench-regression tests passed.');
