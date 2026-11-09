#!/usr/bin/env node
// WCAG 2.1 contrast ratio between two colors.
//
//   node contrast.mjs '#0f172a' '#ffffff' [--json]
//
// Accepts #rgb, #rgba, #rrggbb, #rrggbbaa, rgb(), rgba(), hsl(), hsla(), oklch(), and
// oklab(). Out-of-gamut OKLCH colors are clipped to sRGB. An alpha channel on the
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
    return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]), a: alpha(rgb[4]) };
  }
  const fn = value.match(/^(hsla?|oklch|oklab)\(\s*([^)]*)\)$/);
  if (!fn) return null;
  const [channels, a] = fn[2].split('/').map((s) => s.trim());
  const parts = channels.split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 3 && !(fn[1].startsWith('hsl') && parts.length === 4)) return null;
  const alphaPart = a ?? (parts.length === 4 ? parts.pop() : undefined);
  const num = (s, percentScale = 1) => {
    if (s === 'none') return 0;
    const n = parseFloat(s);
    if (Number.isNaN(n)) return NaN;
    return s.endsWith('%') ? (n / 100) * percentScale : n;
  };
  let srgb;
  if (fn[1].startsWith('hsl')) {
    srgb = hslToSrgb(hue(parts[0]), num(parts[1], 100) / 100, num(parts[2], 100) / 100);
  } else if (fn[1] === 'oklch') {
    const l = num(parts[0], 1);
    const c = num(parts[1], 0.4);
    const h = (hue(parts[2]) * Math.PI) / 180;
    srgb = oklabToSrgb(l, c * Math.cos(h), c * Math.sin(h));
  } else {
    srgb = oklabToSrgb(num(parts[0], 1), num(parts[1], 0.4), num(parts[2], 0.4));
  }
  if (srgb.some((v) => Number.isNaN(v))) return null;
  const [r, g, b] = srgb.map((v) => Math.min(1, Math.max(0, v)) * 255);
  return { r, g, b, a: alpha(alphaPart) };
}

function alpha(s) {
  if (s === undefined) return 1;
  return s.endsWith('%') ? parseFloat(s) / 100 : parseFloat(s);
}

function hue(s) {
  if (s === 'none') return 0;
  const n = parseFloat(s);
  if (s.endsWith('rad')) return (n * 180) / Math.PI;
  if (s.endsWith('turn')) return n * 360;
  if (s.endsWith('grad')) return n * 0.9;
  return n;
}

function hslToSrgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)];
}

// OKLab → linear sRGB → gamma-encoded sRGB (CSS Color 4 reference matrices).
// Out-of-gamut values are clipped per channel.
function oklabToSrgb(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return linear.map((v) => {
    const sign = v < 0 ? -1 : 1;
    const x = Math.abs(v);
    return sign * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
  });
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
  process.stderr.write('Could not parse a color. Use #hex, rgb(), hsl(), oklch(), or oklab().\n');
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
