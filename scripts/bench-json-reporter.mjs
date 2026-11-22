/**
 * Writes a `vitest bench` run to JSON for scripts/check-bench-regression.mjs.
 *
 * Vitest 5 removed `--outputJson`, so the report is produced here instead. The
 * shape is the one the v3 flag emitted, because the regression checker and its
 * fixtures read it:
 *
 *   { files: [ { filepath, groups: [ { fullName, benchmarks: [
 *       { name, mean, median, moe, rme, hz } ] } ] } ] }
 *
 * Latency statistics come from tinybench: `mean`, `moe` and `rme` carry over
 * directly and `median` is the `p50` percentile. `hz` is the throughput mean
 * (operations per second), the same quantity the old report named `hz`.
 *
 * Pass the destination with `--outputFile`, or set BENCH_JSON_OUT. Vitest
 * forwards `--outputFile` to reporters, so in CI it reads:
 *
 *   vitest bench --run --reporter=./scripts/bench-json-reporter.mjs \
 *     --outputFile=bench-head-1.json
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';

/** A group keyed by its describe chain, so repeated runs of one file merge. */
function groupKeyOf(testCase) {
  const parent = testCase.parent;
  // Benchmarks declared straight in the module have no describe to name the
  // group, so the test's own name identifies it.
  return parent.type === 'module' ? testCase.name : parent.fullName;
}

export default class BenchJsonReporter {
  onInit(vitest) {
    this.vitest = vitest;
    /** @type {Map<string, Map<string, {fullName: string, benchmarks: object[]}>>} */
    this.files = new Map();
  }

  onTestCaseBenchmark(testCase, benchmark) {
    // Relative, so head and the base worktree name a file the same way, and the
    // checker can match it against BENCH_CONTROL_FILES.
    const filepath = relative(this.vitest.config.root, testCase.module.moduleId);
    if (!this.files.has(filepath)) this.files.set(filepath, new Map());
    const groups = this.files.get(filepath);

    const fullName = groupKeyOf(testCase);
    if (!groups.has(fullName)) groups.set(fullName, { fullName, benchmarks: [] });
    const group = groups.get(fullName);

    for (const task of benchmark.tasks) {
      const latency = task.latency ?? {};
      const throughput = task.throughput ?? {};
      group.benchmarks.push({
        name: task.name,
        mean: latency.mean,
        median: latency.p50,
        moe: latency.moe,
        rme: latency.rme,
        hz: throughput.mean,
        samplesCount: latency.samplesCount,
      });
    }
  }

  async onTestRunEnd() {
    const out = this.outputFile();
    if (!out) {
      // Without a destination there is nothing to write; the run itself still
      // reports through whatever other reporters are configured.
      return;
    }

    const report = {
      files: [...this.files].map(([filepath, groups]) => ({
        filepath,
        groups: [...groups.values()],
      })),
    };

    const target = resolve(out);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, `${JSON.stringify(report, null, 2)}\n`);
  }

  outputFile() {
    const configured = this.vitest?.config?.outputFile;
    if (typeof configured === 'string') return configured;
    if (configured && typeof configured === 'object') {
      // Vitest keys `--outputFile.<reporter>=path` by reporter name; this
      // reporter is addressed by its module path, so take the only entry.
      const values = Object.values(configured).filter((v) => typeof v === 'string');
      if (values.length > 0) return values[0];
    }
    return process.env.BENCH_JSON_OUT || null;
  }
}
