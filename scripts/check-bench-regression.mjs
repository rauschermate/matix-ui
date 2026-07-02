#!/usr/bin/env node

/**
 * Compares two `vitest bench --run --outputJson <file>` reports (base vs.
 * head) and fails if any benchmark regressed by more than 10%.
 *
 * Why same-runner base-vs-head instead of a committed baseline:
 * CI runner speed varies from run to run (different physical hosts, noisy
 * neighbors), so a baseline number recorded on one CI run can never be
 * compared fairly against a *different* run's numbers — you'd be measuring
 * runner variance, not code. Benchmarking base and head back-to-back on the
 * same runner in the same job controls for that.
 *
 * Noise guard:
 * Most of our benchmarks render tiny SSR trees and finish in well under
 * 1ms (mean ~0.005ms-0.5ms observed locally). At that scale vitest's own
 * reported relative margin of error is frequently 3-6%, so a >10% relative
 * swing can happen from pure sampling noise with zero real code change. To
 * avoid flaking CI on sub-millisecond benchmarks, a regression is only
 * flagged when BOTH:
 *   1. relative regression > REGRESSION_THRESHOLD_PCT (10%), AND
 *   2. absolute mean delta >= MIN_ABS_DELTA_MS (0.02ms / 20us)
 * 0.02ms was chosen as a floor because it's several times the standard
 * deviation observed on our fastest benchmarks, so it filters jitter
 * without masking real regressions — for benchmarks with mean >= 0.5ms,
 * 10% of the mean already exceeds 0.02ms, so the floor never further
 * restricts those.
 *
 * Override:
 * Set BENCH_SKIP=1 (local escape hatch) or BENCH_REGRESSION_OK=1 (set by
 * CI when the PR carries the `bench-regression-ok` label) to print
 * regressions without failing the build — use this to land an intentional,
 * justified regression.
 *
 * Usage:
 *   node scripts/check-bench-regression.mjs <base.json> <head.json>
 */

const REGRESSION_THRESHOLD_PCT = 10;
const MIN_ABS_DELTA_MS = 0.02;

/** Flatten a vitest bench JSON report into Map<key, { mean, hz, name }>. */
function flattenBenchmarks(report) {
  const out = new Map();
  for (const file of report.files ?? []) {
    for (const group of file.groups ?? []) {
      for (const b of group.benchmarks ?? []) {
        const key = `${group.fullName} > ${b.name}`;
        out.set(key, { mean: b.mean, hz: b.hz, name: b.name, group: group.fullName });
      }
    }
  }
  return out;
}

/**
 * Compare a base and head vitest bench report.
 * Returns { results, regressions } where results covers every benchmark
 * seen in either report (status: 'ok' | 'regression' | 'new' | 'removed').
 */
export function compareBenchmarks(baseReport, headReport, options = {}) {
  const thresholdPct = options.thresholdPct ?? REGRESSION_THRESHOLD_PCT;
  const minAbsDeltaMs = options.minAbsDeltaMs ?? MIN_ABS_DELTA_MS;

  const baseBenchmarks = flattenBenchmarks(baseReport);
  const headBenchmarks = flattenBenchmarks(headReport);

  const results = [];
  for (const [key, head] of headBenchmarks) {
    const base = baseBenchmarks.get(key);
    if (!base) {
      results.push({ key, status: 'new', head });
      continue;
    }
    const absDeltaMs = head.mean - base.mean;
    const relPct = base.mean === 0 ? 0 : (absDeltaMs / base.mean) * 100;
    const isRegression = relPct > thresholdPct && absDeltaMs >= minAbsDeltaMs;
    results.push({
      key,
      status: isRegression ? 'regression' : 'ok',
      base,
      head,
      absDeltaMs,
      relPct,
    });
  }
  for (const key of baseBenchmarks.keys()) {
    if (!headBenchmarks.has(key)) {
      results.push({ key, status: 'removed' });
    }
  }

  const regressions = results.filter((r) => r.status === 'regression');
  return { results, regressions, thresholdPct, minAbsDeltaMs };
}

const formatMs = (ms) => `${ms.toFixed(4)}ms`;

export function formatReport({ results, regressions, thresholdPct }) {
  const lines = [];
  const compared = results.filter((r) => r.status === 'ok' || r.status === 'regression');
  lines.push(`Compared ${compared.length} benchmark(s).`);
  for (const r of results) {
    if (r.status === 'new') {
      lines.push(`  [new]        ${r.key}`);
    } else if (r.status === 'removed') {
      lines.push(`  [removed]    ${r.key}`);
    } else if (r.status === 'regression') {
      lines.push(
        `  [REGRESSION] ${r.key}: ${formatMs(r.base.mean)} -> ${formatMs(r.head.mean)} (+${r.relPct.toFixed(1)}%, +${formatMs(r.absDeltaMs)})`,
      );
    } else {
      const sign = r.relPct >= 0 ? '+' : '';
      lines.push(
        `  [ok]         ${r.key}: ${formatMs(r.base.mean)} -> ${formatMs(r.head.mean)} (${sign}${r.relPct.toFixed(1)}%)`,
      );
    }
  }
  if (regressions.length > 0) {
    lines.push('');
    lines.push(`${regressions.length} benchmark(s) regressed by more than ${thresholdPct}%:`);
    for (const r of regressions) {
      lines.push(`  - ${r.key}`);
    }
  }
  return lines.join('\n');
}

async function main() {
  const [, , baseFile, headFile] = process.argv;
  if (!baseFile || !headFile) {
    console.error('Usage: node scripts/check-bench-regression.mjs <base.json> <head.json>');
    process.exit(2);
  }

  const { readFile } = await import('node:fs/promises');
  const [baseReport, headReport] = await Promise.all([
    readFile(baseFile, 'utf8').then(JSON.parse),
    readFile(headFile, 'utf8').then(JSON.parse),
  ]);

  const comparison = compareBenchmarks(baseReport, headReport);
  console.log(formatReport(comparison));

  const override = process.env.BENCH_SKIP === '1' || process.env.BENCH_REGRESSION_OK === '1';

  if (comparison.regressions.length > 0) {
    if (override) {
      console.log(
        '\nOverride active (BENCH_SKIP or bench-regression-ok label) — not failing the build.',
      );
      process.exit(0);
    }
    console.error(
      '\nFAIL: benchmark regression ratchet tripped. Fix the regression, or add the ' +
        '"bench-regression-ok" label to the PR to justify and merge anyway.',
    );
    process.exit(1);
  }

  console.log('\nNo benchmark regressions detected.');
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
