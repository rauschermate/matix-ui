#!/usr/bin/env node

/**
 * Compares two `vitest bench --run --outputJson <file>` reports (base vs.
 * head) and fails only on regressions that are practical, statistically
 * significant, AND corroborated by the median.
 *
 * Why same-runner base-vs-head instead of a committed baseline:
 * CI runner speed varies from run to run (different physical hosts, noisy
 * neighbors), so a baseline number recorded on one CI run can never be
 * compared fairly against a *different* run's numbers — you'd be measuring
 * runner variance, not code. Benchmarking base and head back-to-back on the
 * same runner in the same job controls for that.
 *
 * The gate (all four must hold to flag a regression):
 *
 *   1. Practical effect:   relative mean regression > 10%
 *   2. Absolute floor:     mean delta >= 0.02ms (20us)
 *   3. Significance:       k-scaled 95% confidence intervals around the two
 *                          means do not overlap, i.e.
 *                            delta > k * (moe_base + moe_head),  k = 2
 *   4. Median corroboration: relative *median* regression > 10% too
 *
 * Why this combination (calibrated on two back-to-back runs of identical
 * code, 79 benchmarks):
 *
 * - Our benchmarks render small SSR trees with sub-millisecond means. The
 *   sample distribution is heavily right-skewed: median ~0.01ms but max
 *   ~3ms (GC pauses, scheduler preemption). A burst of slow samples in one
 *   pass inflates that pass's *mean* by 30-65% with zero code change.
 * - A naive Welch t/z-test on vitest's reported `sem` is broken here:
 *   samples within a run are autocorrelated (slow samples arrive in
 *   bursts), so `sem` wildly understates the run-to-run variability of the
 *   mean. On identical code we measured |z| up to ~18 — higher than the
 *   z of a genuine tight +15% regression — so no z cutoff can separate
 *   them. Instead:
 * - Significance via k-scaled CI overlap (condition 3): vitest's `moe` is
 *   the 95% CI half-width of the mean. When a pass is disturbed by runner
 *   noise its moe balloons (we observed rme jumping 2% -> 15-20% on
 *   disturbed passes), which widens the interval exactly when the numbers
 *   deserve less trust. k=2 compensates for the autocorrelation-driven
 *   underestimate while keeping sensitivity: a consistent regression with
 *   typical rme 2-4% per side clears 2*(2%+4%)=12% easily.
 * - Median corroboration (condition 4) is the workhorse against tail
 *   noise: a GC-burst mean spike leaves the median almost flat (identical
 *   code: mean deltas up to +65% had median deltas <= +9%; p95 of |median
 *   delta| was 9.2%), while a real code slowdown slows *every* sample,
 *   median included.
 * - The 0.02ms absolute floor (condition 2) keeps timer-resolution jitter
 *   on the fastest (~0.005ms) benchmarks from ever registering.
 *
 * On identical code, conditions 1-4 together flagged 0 of 79 benchmarks
 * across noisy back-to-back runs; a uniform injected slowdown >10% on a
 * typical bench trips all four.
 *
 * Backward/fixture compatibility: if a report lacks `median` or `moe`
 * (older vitest, hand-written fixtures), the missing condition degrades
 * gracefully — moe defaults to 0 (interval has zero width) and median
 * corroboration falls back to the mean test.
 *
 * Order bias: CI runs a full discarded warmup bench pass before benching
 * head, so head (benched first) is not measured on a cold runner (cold
 * file/transform caches, un-ramped CPU) while base (benched second) is
 * warm — that asymmetry made every comparison drift toward flagging head.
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
const CI_SCALE_K = 2;

/** Flatten a vitest bench JSON report into Map<key, benchmark stats>. */
function flattenBenchmarks(report) {
  const out = new Map();
  for (const file of report.files ?? []) {
    for (const group of file.groups ?? []) {
      for (const b of group.benchmarks ?? []) {
        const key = `${group.fullName} > ${b.name}`;
        out.set(key, {
          mean: b.mean,
          median: b.median,
          moe: b.moe,
          rme: b.rme,
          hz: b.hz,
          name: b.name,
          group: group.fullName,
        });
      }
    }
  }
  return out;
}

/**
 * Compare a base and head vitest bench report.
 * Returns { results, regressions } where results covers every benchmark
 * seen in either report (status: 'ok' | 'regression' | 'new' | 'removed').
 * Non-flagged entries with a >threshold mean delta carry a `noise` field
 * naming the condition(s) that classified the delta as noise.
 */
export function compareBenchmarks(baseReport, headReport, options = {}) {
  const thresholdPct = options.thresholdPct ?? REGRESSION_THRESHOLD_PCT;
  const minAbsDeltaMs = options.minAbsDeltaMs ?? MIN_ABS_DELTA_MS;
  const ciScaleK = options.ciScaleK ?? CI_SCALE_K;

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

    // Condition 1+2: practical effect over the absolute floor.
    const practical = relPct > thresholdPct && absDeltaMs >= minAbsDeltaMs;

    // Condition 3: k-scaled 95% CIs around the means must not overlap.
    const ciGapMs = ciScaleK * ((base.moe ?? 0) + (head.moe ?? 0));
    const significant = absDeltaMs > ciGapMs;

    // Condition 4: the median must regress past the threshold too.
    // Falls back to the mean test when median is unavailable.
    const hasMedians = base.median > 0 && typeof head.median === 'number';
    const medianRelPct = hasMedians ? ((head.median - base.median) / base.median) * 100 : relPct;
    const corroborated = medianRelPct > thresholdPct;

    const isRegression = practical && significant && corroborated;

    const noise = [];
    if (!isRegression && relPct > thresholdPct) {
      if (absDeltaMs < minAbsDeltaMs) noise.push('below absolute floor');
      if (!significant) noise.push('within CI overlap');
      if (!corroborated) noise.push('median stable');
    }

    results.push({
      key,
      status: isRegression ? 'regression' : 'ok',
      base,
      head,
      absDeltaMs,
      relPct,
      medianRelPct,
      significant,
      noise,
    });
  }
  for (const key of baseBenchmarks.keys()) {
    if (!headBenchmarks.has(key)) {
      results.push({ key, status: 'removed' });
    }
  }

  const regressions = results.filter((r) => r.status === 'regression');
  return { results, regressions, thresholdPct, minAbsDeltaMs, ciScaleK };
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
        `  [REGRESSION] ${r.key}: ${formatMs(r.base.mean)} -> ${formatMs(r.head.mean)} ` +
          `(mean +${r.relPct.toFixed(1)}%, median ${r.medianRelPct >= 0 ? '+' : ''}${r.medianRelPct.toFixed(1)}%, +${formatMs(r.absDeltaMs)})`,
      );
    } else if (r.noise.length > 0) {
      lines.push(
        `  [noise]      ${r.key}: ${formatMs(r.base.mean)} -> ${formatMs(r.head.mean)} ` +
          `(mean +${r.relPct.toFixed(1)}%, median ${r.medianRelPct >= 0 ? '+' : ''}${r.medianRelPct.toFixed(1)}%) — not flagged: ${r.noise.join(', ')}`,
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
    lines.push(
      `${regressions.length} benchmark(s) regressed by more than ${thresholdPct}% (significant, median-corroborated):`,
    );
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
