#!/usr/bin/env node

/**
 * Compares two bench reports (base vs. head) and fails only on regressions
 * that are practical, statistically significant, AND corroborated by the
 * median — after normalizing away suite-wide runner drift.
 *
 * Reports come from scripts/bench-json-reporter.mjs, which writes the shape
 * that `vitest bench --outputJson` used to emit before Vitest 5 removed the
 * flag.
 *
 * Why same-runner base-vs-head instead of a committed baseline:
 * CI runner speed varies from run to run (different physical hosts, noisy
 * neighbors), so a baseline number recorded on one CI run can never be
 * compared fairly against a *different* run's numbers — you'd be measuring
 * runner variance, not code. Benchmarking base and head back-to-back on the
 * same runner in the same job controls for that.
 *
 * Suite-wide drift normalization (v3):
 * Even back-to-back on one runner, the runner itself can degrade *between*
 * the two passes (thermal throttling, a noisy neighbor arriving). We
 * observed a docs-only PR where the entire 79-bench suite drifted +10-30%
 * on the head pass and two benches cleared all four gates below. The fix:
 *
 * - Estimate drift as the suite-wide MEDIAN of per-bench relative deltas
 *   (one estimate from the means, one from the medians). The median across
 *   ~79 benches is robust: more than half the suite has to move for it to
 *   shift, so a couple of genuine regressions cannot fake "drift".
 * - Evaluate the gates on drift-adjusted deltas: adjusted head =
 *   head / (1 + drift). This absorbs uniform runner slowdown (and, with
 *   negative drift, stops a runner *speedup* from masking a real
 *   regression that looks flat in raw numbers).
 * - Normalization only activates when >= 6 benchmarks are compared
 *   (MIN_BENCHES_FOR_DRIFT). Below that the median of deltas is dominated
 *   by individual genuine changes, not by the unchanged majority, so
 *   "drift" is not a meaningful concept and v2 behavior applies.
 *
 * The self-masking tension, and the [GLOBAL DRIFT] guard:
 * A PR that genuinely slows EVERYTHING (a tokens/core hot path) is
 * indistinguishable, from a single job's data, from a runner-wide
 * disturbance — both shift every bench. Silently normalizing would let
 * such a PR sail through. So: if the suite-median drift itself exceeds
 * SUITE_DRIFT_THRESHOLD_PCT (10%) on BOTH the mean and the median
 * estimates, the check fails with a distinct [GLOBAL DRIFT] error that
 * says so explicitly — re-run the job if it was runner noise (a rerun
 * lands on a calmer runner), investigate or use the bench-regression-ok
 * label if the slowdown is real. Threshold justification: 10% matches the
 * per-bench practical threshold (a suite-wide slowdown below 10% is one
 * we already tolerate per-bench), and on identical-code calibration runs
 * the suite-median drift between back-to-back passes stayed within a few
 * percent — exceeding 10% means something real happened to the whole
 * suite, whether host or code. Requiring the median-based estimate to
 * agree mirrors gate 4: suite-wide mean-only inflation is tail noise and
 * is safely normalized without failing.
 *
 * The per-bench gate (all four must hold, on drift-adjusted deltas):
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
 * Changed-package scope (v4):
 * Even after the statistical guards above, repeated CI runs can flag
 * different unchanged sub-millisecond component benchmarks. When CI
 * provides BASE_SHA and HEAD_SHA, regressions only fail packages touched by
 * the diff. Changes to shared runtime inputs (`@matix/core`, tokens, the root
 * package manifest, lockfile, or Vitest config) keep the full suite in scope.
 * All measurements remain visible in the report; out-of-scope regressions
 * are explicitly classified as noise rather than silently discarded.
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

import path from 'node:path';
import { pathToFileURL } from 'node:url';

const REGRESSION_THRESHOLD_PCT = 10;
const MIN_ABS_DELTA_MS = 0.02;
const CI_SCALE_K = 2;
const SUITE_DRIFT_THRESHOLD_PCT = 10;
const MIN_BENCHES_FOR_DRIFT = 6;
const SHARED_BENCHMARK_INPUTS = new Set([
  '.github/workflows/ci.yml',
  'bun.lock',
  'package.json',
  'scripts/bench-json-reporter.mjs',
  'scripts/check-bench-regression.mjs',
  'scripts/ci-scope.mjs',
  'tsconfig.json',
  'vitest.config.ts',
  'vitest.setup.ts',
  'vitest.stylex-plugin.ts',
]);
const SHARED_BENCHMARK_PREFIXES = ['packages/core/', 'packages/tokens/', 'tooling/'];
const DOCS_FILE = /\.(md|mdx)$/;

function benchmarkPackage(key) {
  return key.match(/^packages\/([^/]+)\//)?.[1];
}

/**
 * Returns null when every benchmark package is affected; otherwise returns
 * the package names whose benchmarks can be attributed to the diff.
 */
export function detectAffectedBenchmarkPackages(allChangedFiles) {
  const changedFiles = allChangedFiles.filter((file) => !DOCS_FILE.test(file));
  if (
    changedFiles.some(
      (file) =>
        SHARED_BENCHMARK_INPUTS.has(file) ||
        SHARED_BENCHMARK_PREFIXES.some((prefix) => file.startsWith(prefix)),
    )
  ) {
    return null;
  }

  const affected = new Set();
  for (const file of changedFiles) {
    const match = file.match(/^packages\/([^/]+)\//);
    if (match) affected.add(match[1]);
  }
  return affected;
}

// Over-matches on purpose: a `from '…'` inside a comment only adds a file to
// the import graph. Missing a real import would hide an affected benchmark.
const IMPORT_SPECIFIER = /\bfrom\s*['"]([^'"]+)['"]|\bimport\s*\(?\s*['"]([^'"]+)['"]/g;
// Imports the scanner cannot follow. A file that uses one runs every benchmark.
const UNFOLLOWABLE_IMPORT = /\brequire\s*\(|\bimport\s*\(\s*[^'"\s]|\bimport\.meta\.glob/;
const SOURCE_EXTENSIONS = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'];

function resolveRelativeImport(fromFile, specifier, trackedFiles) {
  const base = path.posix.join(path.posix.dirname(fromFile), specifier.replace(/\.js$/, ''));
  return SOURCE_EXTENSIONS.map((ext) => base + ext).find((file) => trackedFiles.has(file));
}

/**
 * The bench files whose import graph contains a changed file. Returns every
 * bench file when a shared input changed, or when an import cannot be
 * resolved, so an unknown dependency always runs the benchmark.
 */
export function affectedBenchmarkFiles(changedFiles, benchFiles, trackedFiles, readSource) {
  const all = [...benchFiles].sort();
  const affectedPackages = detectAffectedBenchmarkPackages(changedFiles);
  if (affectedPackages === null) return all;

  const changed = new Set(changedFiles);
  // A package's config (package.json, tsconfig) can change how all of its
  // source runs. The tsdown config only shapes dist/, which benchmarks skip.
  const configChanged = new Set(
    changedFiles
      .filter(
        (file) =>
          /^packages\/[^/]+\/(?!src\/)/.test(file) &&
          !DOCS_FILE.test(file) &&
          !file.endsWith('/tsdown.config.ts'),
      )
      .map(benchmarkPackage),
  );

  const affected = [];
  for (const benchFile of all) {
    const pkg = benchmarkPackage(benchFile);
    if (configChanged.has(pkg)) {
      affected.push(benchFile);
      continue;
    }
    const seen = new Set();
    const queue = [benchFile];
    let hit = false;
    while (queue.length > 0 && !hit) {
      const file = queue.pop();
      if (seen.has(file)) continue;
      seen.add(file);
      if (changed.has(file)) {
        hit = true;
        break;
      }
      const source = readSource(file);
      if (UNFOLLOWABLE_IMPORT.test(source)) return all;
      for (const match of source.matchAll(IMPORT_SPECIFIER)) {
        const specifier = match[1] ?? match[2];
        if (specifier.startsWith('.')) {
          const resolved = resolveRelativeImport(file, specifier, trackedFiles);
          if (resolved === undefined) return all;
          queue.push(resolved);
        } else if (/^@matix\/(components|charts)(\/|$)/.test(specifier)) {
          const target = specifier.split('/')[1];
          if (affectedPackages.has(target)) hit = true;
        }
      }
    }
    if (hit) affected.push(benchFile);
  }
  return affected;
}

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

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Compare a base and head vitest bench report.
 * Returns { results, regressions, driftApplied, meanDriftPct,
 * medianDriftPct, globalDrift } where results covers every benchmark seen
 * in either report (status: 'ok' | 'regression' | 'new' | 'removed').
 * Non-flagged entries with a >threshold raw mean delta carry a `noise`
 * field naming the condition(s) that classified the delta as noise.
 */
export function compareBenchmarks(baseReport, headReport, options = {}) {
  const thresholdPct = options.thresholdPct ?? REGRESSION_THRESHOLD_PCT;
  const minAbsDeltaMs = options.minAbsDeltaMs ?? MIN_ABS_DELTA_MS;
  const ciScaleK = options.ciScaleK ?? CI_SCALE_K;
  const suiteDriftThresholdPct = options.suiteDriftThresholdPct ?? SUITE_DRIFT_THRESHOLD_PCT;
  const minBenchesForDrift = options.minBenchesForDrift ?? MIN_BENCHES_FOR_DRIFT;

  const baseBenchmarks = flattenBenchmarks(baseReport);
  const headBenchmarks = flattenBenchmarks(headReport);

  // Pass 1: pair benchmarks and estimate suite-wide drift (the robust
  // median of per-bench relative deltas — from the means, and from the
  // medians where available).
  const pairs = [];
  for (const [key, head] of headBenchmarks) {
    const base = baseBenchmarks.get(key);
    if (base) pairs.push({ key, base, head });
  }

  const meanDeltas = pairs
    .filter((p) => p.base.mean > 0)
    .map((p) => ((p.head.mean - p.base.mean) / p.base.mean) * 100);
  const medianDeltas = pairs
    .filter((p) => p.base.median > 0 && typeof p.head.median === 'number')
    .map((p) => ((p.head.median - p.base.median) / p.base.median) * 100);

  const driftApplied = pairs.length >= minBenchesForDrift;
  const meanDriftPct = driftApplied ? median(meanDeltas) : 0;
  const medianDriftPct = driftApplied
    ? medianDeltas.length >= minBenchesForDrift
      ? median(medianDeltas)
      : meanDriftPct
    : 0;

  // Adjustment factors; a drift of -100% or worse is degenerate, ignore it.
  const toAdjFactor = (driftPct) => (driftPct > -100 ? 1 + driftPct / 100 : 1);
  const meanAdj = toAdjFactor(meanDriftPct);
  const medianAdj = toAdjFactor(medianDriftPct);

  // A genuine suite-wide slowdown must not self-mask as "drift": if the
  // suite median itself regressed past the threshold (mean AND median
  // estimates, mirroring gate 4), that is a failure in its own right.
  const globalDrift =
    driftApplied &&
    meanDriftPct > suiteDriftThresholdPct &&
    medianDriftPct > suiteDriftThresholdPct;

  // Pass 2: per-bench gates on drift-adjusted deltas.
  const results = [];
  for (const [key, head] of headBenchmarks) {
    const base = baseBenchmarks.get(key);
    if (!base) {
      results.push({ key, status: 'new', head });
      continue;
    }

    const absDeltaMs = head.mean - base.mean;
    const relPct = base.mean === 0 ? 0 : (absDeltaMs / base.mean) * 100;

    const absDeltaMsAdj = head.mean / meanAdj - base.mean;
    const relPctAdj = base.mean === 0 ? 0 : (absDeltaMsAdj / base.mean) * 100;

    // Condition 1+2: practical effect over the absolute floor.
    const practical = relPctAdj > thresholdPct && absDeltaMsAdj >= minAbsDeltaMs;

    // Condition 3: k-scaled 95% CIs around the means must not overlap.
    const ciGapMs = ciScaleK * ((base.moe ?? 0) + (head.moe ?? 0));
    const significant = absDeltaMsAdj > ciGapMs;

    // Condition 4: the median must regress past the threshold too.
    // Falls back to the mean test when median is unavailable.
    const hasMedians = base.median > 0 && typeof head.median === 'number';
    const medianRelPct = hasMedians ? ((head.median - base.median) / base.median) * 100 : relPct;
    const medianRelPctAdj = hasMedians
      ? ((head.median / medianAdj - base.median) / base.median) * 100
      : relPctAdj;
    const corroborated = medianRelPctAdj > thresholdPct;

    const isRegression = practical && significant && corroborated;

    const noise = [];
    if (!isRegression && relPct > thresholdPct) {
      if (relPctAdj <= thresholdPct) {
        noise.push('suite drift');
      } else {
        if (absDeltaMsAdj < minAbsDeltaMs) noise.push('below absolute floor');
        if (!significant) noise.push('within CI overlap');
        if (!corroborated) noise.push('median stable');
      }
    }

    results.push({
      key,
      status: isRegression ? 'regression' : 'ok',
      base,
      head,
      absDeltaMs,
      relPct,
      medianRelPct,
      absDeltaMsAdj,
      relPctAdj,
      medianRelPctAdj,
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
  return {
    results,
    regressions,
    thresholdPct,
    minAbsDeltaMs,
    ciScaleK,
    driftApplied,
    meanDriftPct,
    medianDriftPct,
    globalDrift,
    suiteDriftThresholdPct,
  };
}

/**
 * Intersect the regressions of independent measurement passes.
 *
 * A real regression reproduces; runner noise does not. On this repo's shared
 * runners a single pass has blamed a different, often untouched benchmark on
 * nearly every run — the same 100k-point chart bench has read +75% and +103%
 * against a base that itself moved 2x between runs of identical code. Widening
 * the threshold far enough to absorb that would stop catching real
 * regressions, so instead a benchmark has to regress in EVERY pass to fail.
 *
 * Global drift is intersected the same way: a genuine suite-wide slowdown
 * shows up in both passes, a descheduled runner in one.
 */
export function confirmRegressions(comparisons) {
  const [first] = comparisons;
  if (comparisons.length < 2) {
    return { ...first, confirmed: first.regressions, unconfirmed: [], passes: comparisons.length };
  }

  const laterKeys = comparisons.slice(1).map((c) => new Set(c.regressions.map((r) => r.key)));
  const confirmed = [];
  const unconfirmed = [];
  for (const regression of first.regressions) {
    const inEvery = laterKeys.every((keys) => keys.has(regression.key));
    (inEvery ? confirmed : unconfirmed).push(regression);
  }

  // A pass can only flag what it also measured; one that never saw the
  // benchmark should not silently confirm or clear it.
  for (const later of comparisons.slice(1)) {
    const firstKeys = new Set(first.regressions.map((r) => r.key));
    for (const regression of later.regressions) {
      if (firstKeys.has(regression.key)) continue;
      unconfirmed.push(regression);
    }
  }

  return {
    ...first,
    confirmed,
    unconfirmed,
    globalDrift: comparisons.every((c) => c.globalDrift),
    passes: comparisons.length,
  };
}

/**
 * Keeps measurements for the full suite but prevents an unchanged package's
 * noisy sample from failing an unrelated PR.
 */
export function scopeBenchmarkComparison(comparison, affectedPackages) {
  if (affectedPackages === null) {
    return { ...comparison, affectedPackages: null };
  }

  const results = comparison.results.map((result) => {
    const packageName = benchmarkPackage(result.key);
    if (
      result.status !== 'regression' ||
      packageName === undefined ||
      affectedPackages.has(packageName)
    ) {
      return result;
    }
    return {
      ...result,
      status: 'ok',
      noise: [...result.noise, 'outside changed package scope'],
    };
  });
  const comparedPackages = new Set(
    results
      .filter((result) => result.status === 'ok' || result.status === 'regression')
      .map((result) => benchmarkPackage(result.key))
      .filter(Boolean),
  );
  const globalDriftRelevant = [...comparedPackages].some((packageName) =>
    affectedPackages.has(packageName),
  );

  return {
    ...comparison,
    results,
    regressions: results.filter((result) => result.status === 'regression'),
    globalDrift: comparison.globalDrift && globalDriftRelevant,
    affectedPackages: [...affectedPackages].sort(),
  };
}

const formatMs = (ms) => `${ms.toFixed(4)}ms`;
const formatPct = (pct) => `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;

export function formatReport(comparison) {
  const {
    results,
    regressions,
    thresholdPct,
    driftApplied,
    meanDriftPct,
    medianDriftPct,
    globalDrift,
    suiteDriftThresholdPct,
  } = comparison;
  const lines = [];
  const compared = results.filter((r) => r.status === 'ok' || r.status === 'regression');
  lines.push(`Compared ${compared.length} benchmark(s).`);
  if (Array.isArray(comparison.affectedPackages)) {
    const scope = comparison.affectedPackages.length
      ? comparison.affectedPackages.join(', ')
      : 'no benchmark packages';
    lines.push(
      `Changed-package scope: ${scope}; regressions outside this scope are informational.`,
    );
  }
  if (driftApplied) {
    lines.push(
      `Suite drift (suite-median relative delta): mean ${formatPct(meanDriftPct)}, ` +
        `median ${formatPct(medianDriftPct)} — gates use drift-adjusted deltas.`,
    );
  }
  for (const r of results) {
    if (r.status === 'new') {
      lines.push(`  [new]        ${r.key}`);
    } else if (r.status === 'removed') {
      lines.push(`  [removed]    ${r.key}`);
    } else if (r.status === 'regression') {
      const adj = driftApplied ? `, raw mean ${formatPct(r.relPct)}` : '';
      lines.push(
        `  [REGRESSION] ${r.key}: ${formatMs(r.base.mean)} -> ${formatMs(r.head.mean)} ` +
          `(mean ${formatPct(r.relPctAdj)}, median ${formatPct(r.medianRelPctAdj)}, ` +
          `+${formatMs(r.absDeltaMsAdj)}${adj})`,
      );
    } else if (r.noise.length > 0) {
      lines.push(
        `  [noise]      ${r.key}: ${formatMs(r.base.mean)} -> ${formatMs(r.head.mean)} ` +
          `(mean ${formatPct(r.relPct)}, median ${formatPct(r.medianRelPct)}) — not flagged: ${r.noise.join(', ')}`,
      );
    } else {
      lines.push(
        `  [ok]         ${r.key}: ${formatMs(r.base.mean)} -> ${formatMs(r.head.mean)} (${formatPct(r.relPct)})`,
      );
    }
  }
  if (globalDrift) {
    lines.push('');
    lines.push(
      `[GLOBAL DRIFT] the whole suite slowed: suite-median delta is mean ${formatPct(meanDriftPct)} / ` +
        `median ${formatPct(medianDriftPct)}, both above the ${suiteDriftThresholdPct}% global threshold.`,
    );
    lines.push('  From one job this is indistinguishable between (a) a runner-wide disturbance');
    lines.push('  (thermal throttling, noisy neighbor) — re-run the job — and (b) a change that');
    lines.push(
      '  genuinely slows every component (tokens/core hot path) — investigate, or add the',
    );
    lines.push('  bench-regression-ok label to accept an intentional suite-wide regression.');
  }
  if (regressions.length > 0) {
    lines.push('');
    lines.push(
      `${regressions.length} benchmark(s) regressed by more than ${thresholdPct}% ` +
        `(significant, median-corroborated${driftApplied ? ', drift-adjusted' : ''}):`,
    );
    for (const r of regressions) {
      lines.push(`  - ${r.key}`);
    }
  }
  return lines.join('\n');
}

async function main() {
  const files = process.argv.slice(2);
  if (files.length < 2 || files.length % 2 !== 0) {
    console.error(
      'Usage: node scripts/check-bench-regression.mjs <base.json> <head.json> [<base2.json> <head2.json> ...]\n' +
        'Pass more than one base/head pair to require a regression to reproduce before failing.',
    );
    process.exit(2);
  }

  const { readFile } = await import('node:fs/promises');
  const reports = await Promise.all(files.map((f) => readFile(f, 'utf8').then(JSON.parse)));

  // Scope every pass the same way, so a package the PR did not touch cannot
  // fail it in one pass and pass in another.
  let affectedPackages;
  const { BASE_SHA: baseSha, HEAD_SHA: headSha } = process.env;
  if (baseSha && headSha) {
    try {
      const { execFileSync } = await import('node:child_process');
      const changedFiles = execFileSync('git', ['diff', '--name-only', baseSha, headSha], {
        encoding: 'utf8',
      })
        .split('\n')
        .filter(Boolean);
      affectedPackages = detectAffectedBenchmarkPackages(changedFiles);
    } catch (error) {
      console.warn(`Could not determine benchmark package scope: ${error.message}`);
    }
  }

  const comparisons = [];
  for (let i = 0; i < reports.length; i += 2) {
    let comparison = compareBenchmarks(reports[i], reports[i + 1]);
    if (affectedPackages !== undefined) {
      comparison = scopeBenchmarkComparison(comparison, affectedPackages);
    }
    comparisons.push(comparison);
  }

  // The first pass carries the detail; later passes only confirm or clear it.
  console.log(formatReport(comparisons[0]));

  const verdict = confirmRegressions(comparisons);

  if (verdict.passes > 1) {
    console.log(`\nConfirmation: ${verdict.passes} independent passes.`);
    for (const regression of verdict.unconfirmed) {
      console.log(
        `  [not reproduced] ${regression.key} — flagged in one pass only, treated as noise.`,
      );
    }
    for (const regression of verdict.confirmed) {
      console.log(`  [reproduced]     ${regression.key} — regressed in every pass.`);
    }
    if (verdict.confirmed.length === 0 && verdict.unconfirmed.length === 0) {
      console.log('  No pass flagged a regression.');
    }
  }

  const override = process.env.BENCH_SKIP === '1' || process.env.BENCH_REGRESSION_OK === '1';

  if (verdict.confirmed.length > 0 || verdict.globalDrift) {
    if (override) {
      console.log(
        '\nOverride active (BENCH_SKIP or bench-regression-ok label) — not failing the build.',
      );
      process.exit(0);
    }
    if (verdict.globalDrift) {
      console.error(
        '\nFAIL: suite-wide slowdown ([GLOBAL DRIFT] above), reproduced in every pass. ' +
          'Fix the global regression, or add the "bench-regression-ok" label to the PR to ' +
          'justify and merge anyway.',
      );
    } else {
      console.error(
        '\nFAIL: benchmark regression ratchet tripped, reproduced in every pass. Fix the ' +
          'regression, or add the "bench-regression-ok" label to the PR to justify and merge ' +
          'anyway.',
      );
    }
    process.exit(1);
  }

  console.log(
    verdict.unconfirmed.length > 0
      ? '\nNo benchmark regression reproduced across passes.'
      : '\nNo benchmark regressions detected.',
  );
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
