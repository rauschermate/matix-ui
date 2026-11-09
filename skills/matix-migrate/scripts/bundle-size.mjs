#!/usr/bin/env node
// Measure the client JS and CSS of a build output, or compare two measurements.
//
//   node bundle-size.mjs <dir> [--routes <html-dir>] [--json out.json] [--verbose] [--top 15]
//   node bundle-size.mjs --compare before.json after.json
//
// --routes reads every .html file under <html-dir> (Next.js: .next/server/app) and sums
// the scripts and stylesheets that each page loads: the first load per route.

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { formatTable, parseArgs, readJson, toPosix } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const signed = (delta) => `${delta > 0 ? '+' : ''}${(delta / 1024).toFixed(1)} KB`;
const pct = (before, after) =>
  before === 0 ? '—' : `${(((after - before) / before) * 100).toFixed(1)}%`;

function listFiles(dir, pattern = /\.(?:js|mjs|cjs|css)$/) {
  const out = [];
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(path);
        continue;
      }
      if (pattern.test(entry.name) && !entry.name.endsWith('.map')) out.push(path);
    }
  }
  return out;
}

function measure(dir) {
  const files = listFiles(dir).map((path) => {
    const buffer = readFileSync(path);
    return {
      file: toPosix(relative(dir, path)),
      type: path.endsWith('.css') ? 'css' : 'js',
      raw: buffer.length,
      gzip: gzipSync(buffer, { level: 9 }).length,
      brotli: brotliCompressSync(buffer).length,
    };
  });
  const totals = {
    js: sum(files.filter((f) => f.type === 'js')),
    css: sum(files.filter((f) => f.type === 'css')),
    all: sum(files),
  };
  return {
    dir: toPosix(dir),
    measuredAt: new Date().toISOString(),
    totals,
    files: files.sort((a, b) => b.gzip - a.gzip),
  };
}

const ASSET_RE =
  /<script\b[^>]*\bsrc="([^"]+)"|<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"|<link\b[^>]*\bhref="([^"]+)"[^>]*\brel="stylesheet"/g;

function routeName(htmlDir, path) {
  const rel = toPosix(relative(htmlDir, path)).replace(/\.html$/, '');
  if (rel === 'index') return '/';
  return `/${rel.replace(/\/index$/, '')}`;
}

/**
 * First-load JS and CSS per route: the assets that each HTML file loads, matched to
 * the measured files. Next.js 16.4 no longer prints this table after `next build`.
 */
function measureRoutes(htmlDir, files) {
  const byPath = new Map(files.map((f) => [f.file, f]));
  const routes = [];
  for (const path of listFiles(htmlDir, /\.html$/)) {
    const route = routeName(htmlDir, path);
    if (route.split('/').some((part) => part.startsWith('_'))) continue;
    const html = readFileSync(path, 'utf8');
    const assets = new Set();
    for (const m of html.matchAll(ASSET_RE)) {
      const url = (m[1] ?? m[2] ?? m[3]).split(/[?#]/)[0];
      const at = url.indexOf('/static/');
      if (at !== -1) assets.add(url.slice(at + '/static/'.length));
    }
    const matched = [...assets].map((a) => byPath.get(a)).filter(Boolean);
    routes.push({
      route,
      missing: assets.size - matched.length,
      js: sum(matched.filter((f) => f.type === 'js')),
      css: sum(matched.filter((f) => f.type === 'css')),
    });
  }
  return routes.sort((a, b) => a.route.localeCompare(b.route));
}

function sum(files) {
  return files.reduce(
    (acc, f) => ({
      files: acc.files + 1,
      raw: acc.raw + f.raw,
      gzip: acc.gzip + f.gzip,
      brotli: acc.brotli + f.brotli,
    }),
    { files: 0, raw: 0, gzip: 0, brotli: 0 },
  );
}

function compare(beforePath, afterPath) {
  const before = readJson(beforePath);
  const after = readJson(afterPath);
  if (!before || !after) {
    process.stderr.write('Could not read the two JSON files.\n');
    process.exit(1);
  }
  const row = (label, b, a) => [label, kb(b), kb(a), signed(a - b), pct(b, a)];
  const afterRoutes = new Map((after.routes ?? []).map((r) => [r.route, r]));
  const routeRows = (before.routes ?? [])
    .filter((r) => afterRoutes.has(r.route))
    .map((r) =>
      row(`Route \`${r.route}\` first-load JS (gzip)`, r.js.gzip, afterRoutes.get(r.route).js.gzip),
    );
  const rows = [
    row('Client JS (gzip)', before.totals.js.gzip, after.totals.js.gzip),
    row('Client CSS (gzip)', before.totals.css.gzip, after.totals.css.gzip),
    row('Total (gzip)', before.totals.all.gzip, after.totals.all.gzip),
    row('Total (brotli)', before.totals.all.brotli, after.totals.all.brotli),
    row('Total (raw)', before.totals.all.raw, after.totals.all.raw),
    row('Largest chunk (gzip)', before.files[0]?.gzip ?? 0, after.files[0]?.gzip ?? 0),
    ...routeRows,
    [
      'Files',
      before.totals.all.files,
      after.totals.all.files,
      String(after.totals.all.files - before.totals.all.files),
      '—',
    ],
  ];
  process.stdout.write(`${formatTable(rows, ['Metric', 'Before', 'After', 'Delta', 'Change'])}\n`);
  process.stdout.write(
    `\nBefore: ${before.dir} (${before.measuredAt})\nAfter:  ${after.dir} (${after.measuredAt})\n`,
  );
}

if (args.compare) {
  const [beforePath, afterPath] = [args.compare, args._[0]];
  if (!beforePath || !afterPath) {
    process.stderr.write('Usage: bundle-size.mjs --compare before.json after.json\n');
    process.exit(1);
  }
  compare(resolve(beforePath), resolve(afterPath));
} else {
  const dir = args._[0] ? resolve(args._[0]) : null;
  if (!dir) {
    process.stderr.write(
      'Usage: bundle-size.mjs <build-output-dir> [--routes <html-dir>] [--json out.json] [--verbose]\n',
    );
    process.exit(1);
  }
  try {
    if (!statSync(dir).isDirectory()) throw new Error('not a directory');
  } catch {
    process.stderr.write(`Not a directory: ${dir}\n`);
    process.exit(1);
  }
  const result = measure(dir);
  if (args.routes) {
    const htmlDir = resolve(String(args.routes));
    try {
      if (!statSync(htmlDir).isDirectory()) throw new Error('not a directory');
    } catch {
      process.stderr.write(`Not a directory: ${htmlDir}\n`);
      process.exit(1);
    }
    result.routes = measureRoutes(htmlDir, result.files);
  }
  const top = Number(args.top ?? 15);
  const rows = [
    [
      'JS',
      result.totals.js.files,
      kb(result.totals.js.raw),
      kb(result.totals.js.gzip),
      kb(result.totals.js.brotli),
    ],
    [
      'CSS',
      result.totals.css.files,
      kb(result.totals.css.raw),
      kb(result.totals.css.gzip),
      kb(result.totals.css.brotli),
    ],
    [
      'Total',
      result.totals.all.files,
      kb(result.totals.all.raw),
      kb(result.totals.all.gzip),
      kb(result.totals.all.brotli),
    ],
  ];
  process.stdout.write(`${formatTable(rows, ['Type', 'Files', 'Raw', 'Gzip', 'Brotli'])}\n`);
  if (result.routes) {
    process.stdout.write('\nFirst load per route (gzip):\n');
    process.stdout.write(
      `${formatTable(
        result.routes.map((r) => [
          r.route,
          r.js.files,
          kb(r.js.gzip),
          kb(r.css.gzip),
          r.missing > 0 ? `${r.missing} asset(s) not in ${args._[0]}` : '',
        ]),
        ['Route', 'JS files', 'JS', 'CSS', 'Note'],
      )}\n`,
    );
    if (result.routes.length === 0)
      process.stdout.write('No .html files found. Save the HTML of dynamic routes first.\n');
  }
  if (args.verbose) {
    process.stdout.write(`\nLargest ${top} files (gzip):\n`);
    process.stdout.write(
      `${formatTable(
        result.files.slice(0, top).map((f) => [f.file, kb(f.raw), kb(f.gzip), kb(f.brotli)]),
        ['File', 'Raw', 'Gzip', 'Brotli'],
      )}\n`,
    );
  }
  if (args.json) {
    const out = resolve(args.json);
    writeFileSync(
      out,
      `${JSON.stringify({ ...result, files: result.files.slice(0, 200) }, null, 2)}\n`,
    );
    process.stdout.write(`\nSaved ${out}\n`);
  }
}
