#!/usr/bin/env node
// Measure the client JS and CSS of a build output, or compare two measurements.
//
//   node bundle-size.mjs <dir> [--json out.json] [--verbose] [--top 15]
//   node bundle-size.mjs --compare before.json after.json

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { formatTable, parseArgs, readJson, toPosix } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const signed = (delta) => `${delta > 0 ? '+' : ''}${(delta / 1024).toFixed(1)} KB`;
const pct = (before, after) =>
  before === 0 ? '—' : `${(((after - before) / before) * 100).toFixed(1)}%`;

function listFiles(dir) {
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
      if (/\.(?:js|mjs|cjs|css)$/.test(entry.name) && !entry.name.endsWith('.map')) out.push(path);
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
  const rows = [
    row('Client JS (gzip)', before.totals.js.gzip, after.totals.js.gzip),
    row('Client CSS (gzip)', before.totals.css.gzip, after.totals.css.gzip),
    row('Total (gzip)', before.totals.all.gzip, after.totals.all.gzip),
    row('Total (brotli)', before.totals.all.brotli, after.totals.all.brotli),
    row('Total (raw)', before.totals.all.raw, after.totals.all.raw),
    row('Largest chunk (gzip)', before.files[0]?.gzip ?? 0, after.files[0]?.gzip ?? 0),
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
      'Usage: bundle-size.mjs <build-output-dir> [--json out.json] [--verbose]\n',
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
