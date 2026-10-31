#!/usr/bin/env node
// WCAG 2.1 contrast ratio between two colors.
//
//   node contrast.mjs '#0f172a' '#ffffff' [--json]
//
// Accepts #rgb, #rgba, #rrggbb, #rrggbbaa, rgb(), and rgba(). An alpha channel on the
// foreground is composited over the background before the ratio is computed.

import { parseArgs } from './lib.mjs';

function parseColor(input) {
  const value = input.trim().toLowerCase();
  const hex = value.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    const n = parseInt(h, 16);
    const hasAlpha = h.length === 8;
    return {
      r: (n >> (hasAlpha ? 24 : 16)) & 255,
      g: (n >> (hasAlpha ? 16 : 8)) & 255,
      b: (n >> (hasAlpha ? 8 : 0)) & 255,
      a: hasAlpha ? (n & 255) / 255 : 1,
    };
  }
  const rgb = value.match(
    /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/,
  );
  if (rgb) {
    let a = 1;
    if (rgb[4] !== undefined)
      a = rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]), a };
  }
  return null;
}

function composite(fg, bg) {
  const a = fg.a;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
}

function channel(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance({ r, g, b }) {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [light, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (light + 0.05) / (dark + 0.05);
}

const args = parseArgs(process.argv.slice(2));
const [fgInput, bgInput] = args._;
if (!fgInput || !bgInput) {
  process.stderr.write(
    "Usage: contrast.mjs <foreground> <background> [--json]\nExample: contrast.mjs '#0f172a' '#ffffff'\n",
  );
  process.exit(1);
}
const fg = parseColor(fgInput);
const bg = parseColor(bgInput);
if (!fg || !bg) {
  process.stderr.write('Could not parse a color. Use #hex or rgb()/rgba().\n');
  process.exit(1);
}
const r = ratio(composite(fg, bg), bg);
const result = {
  foreground: fgInput,
  background: bgInput,
  ratio: Number(r.toFixed(2)),
  aaText: r >= 4.5,
  aaLargeTextAndUi: r >= 3,
  aaaText: r >= 7,
};
if (args.json) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} else {
  const mark = (ok) => (ok ? 'pass' : 'FAIL');
  process.stdout.write(
    `${fgInput} on ${bgInput}: ${result.ratio}:1\n  AA text (4.5:1): ${mark(result.aaText)}\n  AA large text / UI (3:1): ${mark(result.aaLargeTextAndUi)}\n  AAA text (7:1): ${mark(result.aaaText)}\n`,
  );
}
process.exit(result.aaLargeTextAndUi ? 0 : 2);
