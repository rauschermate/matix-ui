#!/usr/bin/env node

import { readdir, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { basename, dirname, join, resolve } from 'node:path';

const COMPONENT_BUDGET = 5 * 1024; // 5KB gzipped per component (hard budget)
const CORE_BUDGET = 2.5 * 1024; // all of @matixui/core; components only pull the ~0.9KB animation chunk
// The full-library budget grows with the library, so a new component does not need a manual bump.
// It still catches growth in the shared chunks, which no per-component budget sees.
const LIBRARY_BUDGET_PER_COMPONENT = 1.55 * 1024;
// An AI Elements component has more states and parts than a classic one, so it gets more room.
const LIBRARY_BUDGET_PER_AI_ELEMENT = 2 * 1024;
// Entries that re-export a provider are not components and add no budget.
const NON_COMPONENT_ENTRIES = new Set(['direction-provider', 'row-selection']);

// Documented exceptions to the 5KB default. Calendar rendering makes the date
// pickers inherently heavier. Ratchet these down, never up.
// Both pickers share the calendar grid chunk with Calendar. Each entry counts
// that chunk in full, so the share lowers the library total, not these sizes.
const BUDGET_EXCEPTIONS = {
  'date-picker': 6 * 1024,
  'date-range-picker': 6 * 1024,
};
// The budgets count only our files, so they miss Base UI code that the app
// bundler keeps. If a chunk that uses a Base UI namespace exports more than one
// binding, Turbopack bundles the whole namespace: Menu grew by 10 KB this way.
// These chunks export separate components, and a test app showed no extra Base UI code.
const MULTI_EXPORT_CHUNKS = new Set(['radio-group', 'select', 'toast']);
// An AI Elements component is a composition: Message is IconButton, Tooltip,
// and Avatar plus its own layout, and Tool is Trace and Code Block plus its
// own states. An app that renders one already loads those parts, so the budget
// measures the code that the component adds. A part counts as reused only if
// the component reaches each file of it. The full-library budget still counts
// each file one time.
const AI_ELEMENTS = new Set([
  'chain-of-thought',
  'chat',
  'checkpoint',
  'code-block',
  'confirmation',
  'context',
  'file-tree',
  'inline-citation',
  'message',
  'plan',
  'prompt-input',
  'queue',
  'reasoning',
  'shimmer',
  'sources',
  'stack-trace',
  'subagent',
  'suggestion',
  'task',
  'terminal',
  'test-results',
  'tool',
  'trace',
]);
const COMPONENTS_DIST = 'packages/components/dist';
const CORE_DIST = 'packages/core/dist';
const CHARTS_DIST = 'packages/charts/dist';
// Charts share one scale/path/axis engine via chunks, so attributing the
// full reachable graph to each entry would count the engine four times.
// Per-chart budget applies to the MARGINAL cost (files reachable only from
// that chart); the shared engine is governed by the package-total budget.
const CHART_MARGINAL_BUDGET = 5 * 1024;
// Whole @matixui/charts package. The v1 budget (15KB) covered four cartesian
// charts; v1.1 adds pie/donut, radial bar/gauge, radar, funnel, treemap, and
// sankey — eleven charts sharing one scale/arc/layout engine. The July 2026
// contract adds accessible data, SSR sizing, contextual formatting, stable
// color slots, development validation, categorical fill treatments, and the
// Treemap secondary-value channel. The marginal and cold-import numbers are
// the primary consumer costs; this tight ceiling caps importing every chart
// and its shared engine together.
// P0.1 rebaselined this from 34 KB: that limit measured raw StyleX calls in an
// artifact consumers could not execute. The compiled artifact is 35.04 KB;
// 35.5 KB keeps less than 0.5 KB of deterministic growth headroom.
// The November 2026 chart fixes (edge-safe x labels, category x values, area
// fill opacity, bar value labels and shape) add 1.2 KB and move it to 36.5 KB.
// The tsdown 0.21 -> 0.23 upgrade adds 0.42 KB of rolldown codegen on
// unchanged source (measured one-variable: 36.37 -> 36.79 KB), so this is
// 37 KB. That is toolchain output, not new product code.
// Translatable table and legend labels in every chart add 0.41 KB on top
// (36.79 -> 37.20 KB) and move it to 37.5 KB.
// The `palette` prop (eight sequential themes and the root class in every
// chart) adds 0.39 KB (37.11 -> 37.50 KB) and moves it to 38 KB.
const CHARTS_TOTAL_BUDGET = 38 * 1024;

const IMPORT_RE = /(?:from|import)\s*\(?\s*["']([^"']+)["']\s*\)?/g;

/**
 * Entry stubs in dist re-export from shared chunks, so gzipping the stub
 * alone measures nothing. Walk relative imports from each entry and sum
 * the gzipped size of every reachable file.
 */
async function collectFiles(entry, seen = new Set()) {
  const path = resolve(entry);
  if (seen.has(path)) return seen;
  seen.add(path);

  const source = await readFile(path, 'utf8');
  for (const match of source.matchAll(IMPORT_RE)) {
    const spec = match[1];
    if (!spec.startsWith('.')) continue; // externals don't count against us
    const target = resolve(dirname(path), spec.endsWith('.js') ? spec : `${spec}.js`);
    await collectFiles(target, seen);
  }
  return seen;
}

async function gzipped(files) {
  let total = 0;
  for (const file of files) {
    total += gzipSync(await readFile(file)).length;
  }
  return total;
}

const kb = (bytes) => `${(bytes / 1024).toFixed(2)} KB`;

async function main() {
  let failed = false;
  const libraryFiles = new Set();
  let componentCount = 0;
  let aiElementCount = 0;

  const entries = await readdir(COMPONENTS_DIST, { withFileTypes: true });
  const components = entries.filter((e) => e.isDirectory()).map((e) => e.name);

  const reachable = new Map();
  for (const name of components.sort()) {
    const entry = resolve(COMPONENTS_DIST, name, 'index.js');
    try {
      reachable.set(name, { entry, files: await collectFiles(entry) });
    } catch {
      // no index.js — not a component entry
    }
  }

  for (const [name, { files }] of reachable) {
    for (const f of files) libraryFiles.add(f);
    if (AI_ELEMENTS.has(name)) aiElementCount++;
    else if (!NON_COMPONENT_ENTRIES.has(name)) componentCount++;

    const coldSize = await gzipped(files);
    const own = new Set(files);
    const reused = [];
    if (AI_ELEMENTS.has(name)) {
      for (const [part, { entry, files: partFiles }] of reachable) {
        if (part === name) continue;
        const shared = [...partFiles].filter((f) => f !== entry);
        if (shared.length === 0 || !shared.every((f) => files.has(f))) continue;
        reused.push(part);
        for (const f of shared) own.delete(f);
      }
    }
    const size = reused.length > 0 ? await gzipped(own) : coldSize;

    const budget = BUDGET_EXCEPTIONS[name] ?? COMPONENT_BUDGET;
    const over = size > budget;
    let note = name in BUDGET_EXCEPTIONS ? ` (exception: ${kb(budget)})` : '';
    if (reused.length > 0) note += ` own code; ${kb(coldSize)} cold import`;
    console.log(
      `${over ? '❌ OVER' : '✅'} ${name}: ${kb(size)} gzipped (${files.size} files)${note}`,
    );
    if (over) failed = true;
  }

  for (const file of libraryFiles) {
    if (dirname(file) !== resolve(COMPONENTS_DIST)) continue;
    const chunk = basename(file);
    if ([...MULTI_EXPORT_CHUNKS].some((name) => chunk.startsWith(`${name}-`))) continue;
    const code = await readFile(file, 'utf8');
    if (!code.includes('@base-ui/react/')) continue;
    const exported =
      code
        .match(/export\{[^}]*\}/g)
        ?.at(-1)
        ?.split(',').length ?? 0;
    if (exported > 1) {
      console.log(`❌ ${chunk} exports ${exported} bindings; alias the parts in the entry`);
      failed = true;
    }
  }

  const librarySize = await gzipped(libraryFiles);
  const libraryBudget =
    componentCount * LIBRARY_BUDGET_PER_COMPONENT + aiElementCount * LIBRARY_BUDGET_PER_AI_ELEMENT;
  const libraryOver = librarySize > libraryBudget;
  console.log(
    `\n${libraryOver ? '❌ OVER' : '✅'} full library: ${kb(librarySize)} gzipped (budget ${kb(libraryBudget)} = ${componentCount} components × ${kb(LIBRARY_BUDGET_PER_COMPONENT)} + ${aiElementCount} AI elements × ${kb(LIBRARY_BUDGET_PER_AI_ELEMENT)})`,
  );
  if (libraryOver) failed = true;

  try {
    const chartEntries = await readdir(CHARTS_DIST, { withFileTypes: true });
    const chartNames = chartEntries
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();

    // First pass: reachable file sets per chart, plus reference counts.
    const reachable = new Map();
    const refCount = new Map();
    for (const name of chartNames) {
      let files;
      try {
        files = await collectFiles(join(CHARTS_DIST, name, 'index.js'));
      } catch {
        continue;
      }
      reachable.set(name, files);
      for (const f of files) refCount.set(f, (refCount.get(f) ?? 0) + 1);
    }

    const chartsFiles = new Set();
    for (const [name, files] of reachable) {
      for (const f of files) chartsFiles.add(f);
      const marginal = [...files].filter((f) => refCount.get(f) === 1);
      const marginalSize = await gzipped(marginal);
      const coldSize = await gzipped(files);
      const over = marginalSize > CHART_MARGINAL_BUDGET;
      console.log(
        `${over ? '❌ OVER' : '✅'} charts/${name}: ${kb(marginalSize)} gzipped marginal; ${kb(coldSize)} cold import (${marginal.length}/${files.size} files exclusive)`,
      );
      if (over) failed = true;
    }
    if (chartsFiles.size > 0) {
      const chartsSize = await gzipped(chartsFiles);
      const chartsOver = chartsSize > CHARTS_TOTAL_BUDGET;
      console.log(
        `${chartsOver ? '❌ OVER' : '✅'} @matixui/charts total (engine + all charts): ${kb(chartsSize)} gzipped (budget ${kb(CHARTS_TOTAL_BUDGET)})`,
      );
      if (chartsOver) failed = true;
    }
  } catch {
    console.warn('⚠️  @matixui/charts dist not found — run turbo build first');
    failed = true;
  }

  try {
    const coreFiles = await collectFiles(join(CORE_DIST, 'index.js'));
    const coreSize = await gzipped(coreFiles);
    const coreOver = coreSize > CORE_BUDGET;
    console.log(
      `${coreOver ? '❌ OVER' : '✅'} @matixui/core: ${kb(coreSize)} gzipped (budget ${kb(CORE_BUDGET)})`,
    );
    if (coreOver) failed = true;
  } catch {
    console.warn('⚠️  @matixui/core dist not found — run turbo build first');
    failed = true;
  }

  if (failed) {
    console.error('\nBundle size budget exceeded.');
    process.exit(1);
  }
  console.log('\nAll bundle size budgets met.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
