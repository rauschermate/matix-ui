#!/usr/bin/env node
/**
 * Displacement-map generator for the Liquid Glass theme's Chromium-only
 * backdrop refraction (docs-site progressive enhancement, see
 * apps/web/src/components/glass-refract-defs.tsx).
 *
 * The SDF displacement-field math is ported from samasante/liquid-glass
 * (https://github.com/samasante/liquid-glass — MIT License, Copyright (c)
 * 2026 Sam Asante), src/displacement.ts. Full upstream license text:
 * THIRD_PARTY_LICENSES.md at the repo root. Encoding per pixel:
 *   R — X displacement (128 = neutral)
 *   G — Y displacement (128 = neutral)
 *   B — specular/glow mask (128 = none, 255 = full)
 * An SVG feDisplacementMap chain refracts the backdrop through the map, with
 * an RGB split for chromatic aberration and the B channel lifted into a
 * specular highlight.
 *
 * The output is COMMITTED (embedded as a data URI in glass-refract-map.ts) —
 * it is not regenerated at build time. Re-run this script only to retune the
 * optics:
 *
 *   bun scripts/generate-glass-map.mjs            # data URI on stdout
 *   bun scripts/generate-glass-map.mjs --out apps/web/src/components/glass-refract-map.ts
 *
 * Zero dependencies: the PNG is encoded by hand (8-bit RGBA, a single IDAT)
 * with node:zlib for the deflate stream. One scanline filter (None / Sub /
 * Up, applied uniformly) is chosen by smallest output — the field is smooth,
 * so delta filtering roughly halves the embedded data URI.
 */

import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

// ── Optics (material-tuned: a subtle glass surface, not a magnifier) ────────
// The map is stretched over each element's bounding box, so only fractions of
// the lens survive; px-denominated params (borderRadius, sheenWidth) are
// relative to this reference lens size.
const MAP_SIZE = 512;
const HALF_W = 95; // reference lens: 190×190 (button-scale, like the source's default)
const HALF_H = 95;
const BORDER_RADIUS = Math.round(0.28 * 2 * HALF_W); // ≈28% of size — pill-ish, tolerable stretched
const DEPTH = 0.5; // refraction reach inward (fraction) — keeps the centre flat
const CURVATURE = 0.3; // gentle body dome (spherical cap)
const BEND = 0.45; // rim meniscus strength
const BEND_WIDTH = 0.16; // meniscus band width (fraction of min half-extent)
const SOFT_EDGE = true;
const CLIP_TO_SHAPE = true;
const SHEEN = 0.32;
const SHEEN_WIDTH = 3; // px at reference lens scale
const SHEEN_FALLOFF = 1.5;
const SHEEN_ANGLE = 45; // light from top-left
const GLOW = 0.1;
const GLOW_SPREAD = 1;
const GLOW_FALLOFF = 0.5;

// erf(x) ≈ tanh(√π·x) — same cheap approximation the source uses.
const ERF_K = Math.sqrt(Math.PI);
const erf = (x) => Math.tanh(ERF_K * x);

// Spherical-cap dome constants: R = (a² + h²) / 2h, normalized so the mean
// displacement over the half-extent lands at 0.5.
const domeGradientMean = (radius, halfExtent) =>
  halfExtent > 0 ? (radius - Math.sqrt(radius * radius - halfExtent * halfExtent)) / halfExtent : 0;

const computeDomeConstants = (capDepth, halfW, halfH) => {
  const cap = Math.max(0.01, Math.min(capDepth, Math.min(halfW, halfH) - 1));
  const Rx = (halfW * halfW + cap * cap) / (2 * cap);
  const Ry = (halfH * halfH + cap * cap) / (2 * cap);
  const meanX = domeGradientMean(Rx, halfW);
  const meanY = domeGradientMean(Ry, halfH);
  return {
    Rx,
    Ry,
    scaleX: meanX > 0 ? 0.5 / meanX : 1,
    scaleY: meanY > 0 ? 0.5 / meanY : 1,
  };
};

const domeGradient = (distance, radius, scale) => {
  const inside = Math.min(distance, radius * (1 - 1e-3));
  return (inside / Math.sqrt(radius * radius - inside * inside)) * scale;
};

// 8-bit encode, clamped (the source relies on Uint8ClampedArray clamping).
const clampByte = (v) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);
const encodeAxis = (signed) => clampByte((0.5 + signed) * 255 + 0.5);
const encodeSpec = (spec) => clampByte(127 * spec + 128 + 0.5);

// ── Field generation (quadrant-mirrored, like the source's fast path) ──────
function generateMap() {
  const size = MAP_SIZE;
  const data = Buffer.alloc(size * size * 4);
  const half = size >> 1;
  const halfW = HALF_W;
  const halfH = HALF_H;
  const radius = Math.min(BORDER_RADIUS, Math.min(halfW, halfH));
  const minHalf = Math.min(halfW, halfH);
  const depthPx = Math.min(DEPTH * minHalf, minHalf - 1);
  const innerHalfW = Math.max(0, halfW - depthPx);
  const innerHalfH = Math.max(0, halfH - depthPx);
  const innerRadius = Math.max(0, Math.min(BORDER_RADIUS, Math.min(innerHalfW, innerHalfH)));
  const falloff = depthPx > 0 ? Math.SQRT1_2 / depthPx : 1e6;
  const angle = (SHEEN_ANGLE * Math.PI) / 180;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const edgeInv = SHEEN_WIDTH > 0 ? 1 / SHEEN_WIDTH : 0;
  const glowReachInv = 1 / Math.max(2, GLOW_SPREAD * minHalf);
  const stepX = (2 * halfW) / size;
  const stepY = (2 * halfH) / size;
  const invW = 1 / halfW;
  const invH = 1 / halfH;
  const domeCap = CURVATURE * minHalf;
  const dome = computeDomeConstants(domeCap, halfW, halfH);
  const erInv = 1 / Math.max(2, BEND_WIDTH * minHalf);
  const sheenNorm = Math.SQRT1_2;

  const cornerDistance = (ox, oy) => (ox > 0 || oy > 0 ? Math.sqrt(ox * ox + oy * oy) : 0);

  // Per-column dome LUT (X axis), mirroring the source.
  const lut = new Float64Array(half);
  {
    const r2 = dome.Rx * dome.Rx;
    const rMax = dome.Rx * (1 - 1e-3);
    for (let col = 0; col < half; col += 1) {
      const px = -((col + 0.5) * stepX - halfW);
      const clamped = px < rMax ? px : rMax;
      lut[col] = (clamped / Math.sqrt(r2 - clamped * clamped)) * dome.scaleX;
    }
  }

  for (let row = 0; row < half; row += 1) {
    const mirrorRow = size - 1 - row;
    const py = -((row + 0.5) * stepY - halfH);
    const edgeY = py - halfH + radius;
    const innerEdgeY = SOFT_EDGE ? py - innerHalfH + innerRadius : 0;
    const dirYBase = domeGradient(py, dome.Ry, dome.scaleY);
    const normY = py * invH > 1 ? 1 : py * invH;
    const rowBase = row * size;
    const mirrorRowBase = mirrorRow * size;
    for (let col = 0; col < half; col += 1) {
      const mirrorCol = size - 1 - col;
      const px = -((col + 0.5) * stepX - halfW);
      const edgeX = px - halfW + radius;
      const sdf =
        cornerDistance(edgeX > 0 ? edgeX : 0, edgeY > 0 ? edgeY : 0) +
        (edgeX > edgeY ? (edgeX > 0 ? 0 : edgeX) : edgeY > 0 ? 0 : edgeY) -
        radius;

      const i00 = (rowBase + col) * 4;
      const i01 = (rowBase + mirrorCol) * 4;
      const i10 = (mirrorRowBase + col) * 4;
      const i11 = (mirrorRowBase + mirrorCol) * 4;

      if (CLIP_TO_SHAPE && sdf >= 0) {
        for (const idx of [i00, i01, i10, i11]) {
          data[idx] = 128;
          data[idx + 1] = 128;
          data[idx + 2] = 128;
          data[idx + 3] = 255;
        }
        continue;
      }

      const dirX = lut[col];
      const dirY = dirYBase;

      let edgeOpacity = 1;
      if (SOFT_EDGE) {
        const ix = px - innerHalfW + innerRadius;
        const innerSdf =
          cornerDistance(ix > 0 ? ix : 0, innerEdgeY > 0 ? innerEdgeY : 0) +
          (ix > innerEdgeY ? (ix > 0 ? 0 : ix) : innerEdgeY > 0 ? 0 : innerEdgeY) -
          innerRadius;
        edgeOpacity = 0.5 * (1 + erf(innerSdf * falloff));
      }

      let dx = 0.5 * dirX * edgeOpacity;
      let dy = 0.5 * dirY * edgeOpacity;
      // Rim meniscus: a soft bump peaking ~1/3 of the band inside the contour
      // (6.75 = 27/4 normalises s²(1−s) to peak 1 at s = 2/3), pushing inward
      // along the dome direction — the "liquid lip".
      {
        const s = sdf < 0 ? Math.max(0, 1 + sdf * erInv) : 0;
        if (s > 0) {
          const len = Math.sqrt(dirX * dirX + dirY * dirY);
          if (len > 1e-4) {
            const m = 6.75 * s * s * (1 - s);
            const a = (0.5 * BEND * m * edgeOpacity) / len;
            dx += dirX * a;
            dy += dirY * a;
          }
        }
      }

      // Specular: `specMain` rides the TL↔BR diagonal, `specCross` the TR↔BL
      // diagonal (the specular axis flips with each mirror).
      let specMain = 0;
      let specCross = 0;
      {
        const normX = px * invW > 1 ? 1 : px * invW;
        const axisMain = Math.min(1, Math.abs(normX * cosA + normY * sinA) * sheenNorm);
        const axisCross = Math.min(1, Math.abs(normX * cosA - normY * sinA) * sheenNorm);
        // Directional edge sheen with a 0.16 all-around floor.
        {
          const band = sdf < 0 ? Math.max(0, 1 + sdf * edgeInv) : 0;
          const b = SHEEN * Math.pow(band, SHEEN_FALLOFF);
          specMain += b * (0.16 + 0.84 * Math.pow(axisMain, 1.6));
          specCross += b * (0.16 + 0.84 * Math.pow(axisCross, 1.6));
        }
        // Soft inner glow (smoothstep from the edge, all around).
        {
          const reach = sdf < 0 ? Math.min(1, -sdf * glowReachInv) : 1;
          const t = 1 - reach;
          const g = GLOW * Math.pow(t * t * (3 - 2 * t), GLOW_FALLOFF) * edgeOpacity;
          specMain += g * (0.6 + 0.4 * axisMain);
          specCross += g * (0.6 + 0.4 * axisCross);
        }
        specMain = Math.max(-1, Math.min(1, specMain));
        specCross = Math.max(-1, Math.min(1, specCross));
      }

      const rPos = encodeAxis(dx);
      const rNeg = encodeAxis(-dx);
      const gPos = encodeAxis(dy);
      const gNeg = encodeAxis(-dy);
      const bMain = encodeSpec(specMain);
      const bCross = encodeSpec(specCross);

      data[i00] = rPos;
      data[i00 + 1] = gPos;
      data[i00 + 2] = bMain;
      data[i00 + 3] = 255;
      data[i01] = rNeg;
      data[i01 + 1] = gPos;
      data[i01 + 2] = bCross;
      data[i01 + 3] = 255;
      data[i10] = rPos;
      data[i10 + 1] = gNeg;
      data[i10 + 2] = bCross;
      data[i10 + 3] = 255;
      data[i11] = rNeg;
      data[i11 + 1] = gNeg;
      data[i11 + 2] = bMain;
      data[i11 + 3] = 255;
    }
  }
  return data;
}

// ── Minimal PNG encoder (8-bit RGBA, one IDAT, filter byte 0/scanline) ─────
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (type, payload) => {
  const out = Buffer.alloc(payload.length + 12);
  out.writeUInt32BE(payload.length, 0);
  out.write(type, 4, 'ascii');
  payload.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + payload.length)), 8 + payload.length);
  return out;
};

function encodePng(rgba, size) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter method
  ihdr[12] = 0; // no interlace
  // Filtered stream: each scanline prefixed with a filter byte. Try None (0),
  // Sub (1, delta vs the pixel to the left) and Up (2, delta vs the row
  // above) uniformly and keep whichever deflates smallest.
  const stride = size * 4;
  const bpp = 4;
  const filtered = (type) => {
    const raw = Buffer.alloc((stride + 1) * size);
    for (let y = 0; y < size; y += 1) {
      const rowAt = y * (stride + 1);
      raw[rowAt] = type;
      for (let i = 0; i < stride; i += 1) {
        const v = rgba[y * stride + i];
        let pred = 0;
        if (type === 1) pred = i >= bpp ? rgba[y * stride + i - bpp] : 0;
        else if (type === 2) pred = y > 0 ? rgba[(y - 1) * stride + i] : 0;
        raw[rowAt + 1 + i] = (v - pred) & 0xff;
      }
    }
    return deflateSync(raw, { level: 9 });
  };
  let idat = filtered(0);
  for (const type of [1, 2]) {
    const candidate = filtered(type);
    if (candidate.length < idat.length) idat = candidate;
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ── Numeric sanity checks on the raw field ──────────────────────────────────
function verify(data, size) {
  const px = (x, y) => {
    const i = (y * size + x) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const c = size >> 1;
  // Centre is neutral (depth 0.5 gates the dome out of the middle).
  const [cr, cg, cb] = px(c, c);
  assert.ok(Math.abs(cr - 128) <= 1, `centre R ${cr} ≉ 128`);
  assert.ok(Math.abs(cg - 128) <= 1, `centre G ${cg} ≉ 128`);
  assert.ok(Math.abs(cb - 128) <= 2, `centre B ${cb} ≉ 128`);
  // Rim band displaces: a pixel just inside the left edge at mid-height.
  const rimX = Math.round(size * 0.02);
  const [rr] = px(rimX, c);
  assert.ok(rr > 140, `left-rim R ${rr} should deviate above 128`);
  const [rr2] = px(size - 1 - rimX, c);
  assert.ok(rr2 < 116, `right-rim R ${rr2} should deviate below 128`);
  // Corners (outside the rounded rect) are neutral — clipToShape.
  const [or, og, ob] = px(2, 2);
  assert.deepEqual([or, og, ob], [128, 128, 128], 'outside-shape pixel not neutral');
  // Specular sheen pools toward sheenAngle 45° (TL/BR diagonal): the B channel
  // just inside the TL corner outranks the same spot at the TR corner.
  const d = Math.round(size * 0.09); // inside the corner radius, on the rim
  const bTL = px(d, d)[2];
  const bTR = px(size - 1 - d, d)[2];
  assert.ok(bTL > 128, `TL corner B ${bTL} should be lifted above 128`);
  assert.ok(bTL > bTR + 4, `TL corner B ${bTL} should outrank TR ${bTR} (45° sheen)`);
  return { centre: [cr, cg, cb], leftRimR: rr, rightRimR: rr2, bTL, bTR };
}

const data = generateMap();
const stats = verify(data, MAP_SIZE);
const png = encodePng(data, MAP_SIZE);
const uri = `data:image/png;base64,${png.toString('base64')}`;

const outFlag = process.argv.indexOf('--out');
if (outFlag !== -1 && process.argv[outFlag + 1]) {
  const file = process.argv[outFlag + 1];
  const module = `// GENERATED by scripts/generate-glass-map.mjs — do not edit by hand.
// SDF displacement map (512×512 PNG) for the Liquid Glass Chromium-only
// refraction filter. Math ported from samasante/liquid-glass (MIT, © 2026
// Sam Asante). R/G = X/Y displacement around 128, B = specular mask.
export const GLASS_REFRACT_MAP =
  '${uri}';
`;
  writeFileSync(file, module);
  console.error(
    `wrote ${file} (${(png.length / 1024).toFixed(1)}KB PNG, ${(uri.length / 1024).toFixed(1)}KB data URI)`,
  );
} else {
  console.log(uri);
}
console.error(
  `checks: centre=${stats.centre} leftRimR=${stats.leftRimR} rightRimR=${stats.rightRimR} bTL=${stats.bTL} bTR=${stats.bTR}`,
);
