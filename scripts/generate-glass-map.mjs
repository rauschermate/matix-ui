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
 * ── Nine-slice ──────────────────────────────────────────────────────────────
 *
 * This used to emit ONE square map that the filter stretched over each
 * element's bounding box. That only reads correctly on a square: the lens was
 * tuned for a 190×190 button, so on a 704×202 card (3.5:1) the circular rim
 * band stretched into a visible ellipse across the middle of the surface.
 *
 * So the field is emitted as nine slices instead — four corners, four edges,
 * and an implicit neutral centre the filter floods. Corners keep their pixel
 * size at every element size; each edge strip is one pixel along the axis it
 * is stretched on, which is lossless because the profile is constant along
 * that axis. The rim reads the same width on a button and on a dialog.
 *
 * All four corners and all four edges come from a single generated field: the
 * optics are quadrant-symmetric, so the four corner tiles are the field's four
 * corners and the edge strips are cuts taken mid-edge, away from any corner.
 *
 *   bun scripts/generate-glass-map.mjs            # module source on stdout
 *   bun scripts/generate-glass-map.mjs --out apps/web/src/components/glass-refract-map.ts
 *
 * Zero dependencies: the PNGs are encoded by hand (8-bit RGBA, a single IDAT)
 * with node:zlib for the deflate stream. One scanline filter (None / Sub /
 * Up, applied uniformly) is chosen by smallest output.
 */

import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

// ── Optics (material-tuned: a subtle glass surface, not a magnifier) ────────
// Everything here is in CSS pixels now, and stays that size on the rendered
// element — that is the whole point of the nine-slice. FIELD is only the
// scratch canvas the slices are cut from; it must be comfortably larger than
// 2×SLICE so the mid-edge cuts sit on a straight run, far from both corners.
const FIELD = 256;
const RADIUS = 16; // corner radius of the lens contour
const BAND = 16; // refraction reach inward from the contour
const SLICE = RADIUS + BAND; // corner tile size, and edge strip depth

const HALF_W = FIELD / 2;
const HALF_H = FIELD / 2;
const BORDER_RADIUS = RADIUS;
const DEPTH_PX = BAND; // refraction reach inward — keeps the centre flat
const CURVATURE = 0.3; // gentle body dome (spherical cap)
const BEND = 0.45; // rim meniscus strength
const BEND_WIDTH_PX = 14; // meniscus band width
const SOFT_EDGE = true;
const CLIP_TO_SHAPE = true;
const SHEEN = 0.32;
const SHEEN_WIDTH = 3; // px
const SHEEN_FALLOFF = 1.5;
const SHEEN_ANGLE = 45; // light from top-left
const GLOW = 0.1;
const GLOW_SPREAD_PX = BAND; // inner glow must die out inside the slice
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
function generateField() {
  const size = FIELD;
  const data = Buffer.alloc(size * size * 4);
  const half = size >> 1;
  const halfW = HALF_W;
  const halfH = HALF_H;
  const radius = Math.min(BORDER_RADIUS, Math.min(halfW, halfH));
  const minHalf = Math.min(halfW, halfH);
  const depthPx = Math.min(DEPTH_PX, minHalf - 1);
  const innerHalfW = Math.max(0, halfW - depthPx);
  const innerHalfH = Math.max(0, halfH - depthPx);
  const innerRadius = Math.max(0, Math.min(BORDER_RADIUS, Math.min(innerHalfW, innerHalfH)));
  const falloff = depthPx > 0 ? Math.SQRT1_2 / depthPx : 1e6;
  const angle = (SHEEN_ANGLE * Math.PI) / 180;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const edgeInv = SHEEN_WIDTH > 0 ? 1 / SHEEN_WIDTH : 0;
  const glowReachInv = 1 / Math.max(2, GLOW_SPREAD_PX);
  const stepX = (2 * halfW) / size;
  const stepY = (2 * halfH) / size;
  const invW = 1 / halfW;
  const invH = 1 / halfH;
  const domeCap = CURVATURE * minHalf;
  const dome = computeDomeConstants(domeCap, halfW, halfH);
  const erInv = 1 / Math.max(2, BEND_WIDTH_PX);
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

      // Nine-slice window. The erf falloff has a long tail — at BAND=22 the
      // field is still ~5/255 off neutral 46px in — and a slice whose inner
      // edge is not neutral meets the flooded centre with a visible step. This
      // lands it on exactly neutral at the slice boundary, with zero gradient
      // (smoothstep), so every seam is continuous by construction.
      {
        const depth = -sdf;
        const t = depth >= SLICE ? 1 : depth <= 0 ? 0 : depth / SLICE;
        edgeOpacity *= 1 - t * t * (3 - 2 * t);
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

/** Cut a w×h rectangle out of the FIELD×FIELD RGBA buffer. */
function crop(field, x, y, w, h) {
  const out = Buffer.alloc(w * h * 4);
  for (let row = 0; row < h; row += 1) {
    const from = ((y + row) * FIELD + x) * 4;
    field.copy(out, row * w * 4, from, from + w * 4);
  }
  return out;
}

/**
 * The nine slices, cut from one field.
 *
 * Corners are SLICE×SLICE. Edge strips are one pixel along the axis the
 * filter stretches them on — the profile is constant there, so stretching a
 * single pixel row is exact rather than approximate. Mid-edge cuts are taken
 * at the field's centre line, the furthest point from either corner.
 */
function sliceField(field) {
  const far = FIELD - SLICE;
  const mid = FIELD >> 1;
  return {
    topLeft: crop(field, 0, 0, SLICE, SLICE),
    topRight: crop(field, far, 0, SLICE, SLICE),
    bottomLeft: crop(field, 0, far, SLICE, SLICE),
    bottomRight: crop(field, far, far, SLICE, SLICE),
    top: crop(field, mid, 0, 1, SLICE),
    bottom: crop(field, mid, far, 1, SLICE),
    left: crop(field, 0, mid, SLICE, 1),
    right: crop(field, far, mid, SLICE, 1),
  };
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

function encodePng(rgba, width, height) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter method
  ihdr[12] = 0; // no interlace
  // Filtered stream: each scanline prefixed with a filter byte. Try None (0),
  // Sub (1, delta vs the pixel to the left) and Up (2, delta vs the row
  // above) uniformly and keep whichever deflates smallest.
  const stride = width * 4;
  const bpp = 4;
  const filtered = (type) => {
    const raw = Buffer.alloc((stride + 1) * height);
    for (let y = 0; y < height; y += 1) {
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
function verify(field, slices) {
  const at = (buf, w, x, y) => {
    const i = (y * w + x) * 4;
    return [buf[i], buf[i + 1], buf[i + 2]];
  };
  const c = FIELD >> 1;
  // Centre is neutral (the band keeps the dome out of the middle).
  const [cr, cg, cb] = at(field, FIELD, c, c);
  assert.ok(Math.abs(cr - 128) <= 1, `centre R ${cr} ≉ 128`);
  assert.ok(Math.abs(cg - 128) <= 1, `centre G ${cg} ≉ 128`);
  assert.ok(Math.abs(cb - 128) <= 2, `centre B ${cb} ≉ 128`);
  // The nine-slice only works if the field is flat by the time the slice ends
  // — otherwise the seam between an edge strip and the flooded centre steps.
  for (const [name, buf, w] of [
    ['left', slices.left, SLICE],
    ['top', slices.top, 1],
  ]) {
    const inner = name === 'left' ? at(buf, w, SLICE - 1, 0) : at(buf, w, 0, SLICE - 1);
    assert.ok(
      inner.every((v) => Math.abs(v - 128) <= 2),
      `${name} strip must reach neutral at its inner edge, got ${inner}`,
    );
  }
  // Rim band displaces: a pixel just inside the left edge at mid-height.
  const [lr] = at(slices.left, SLICE, 1, 0);
  assert.ok(lr > 140, `left-rim R ${lr} should deviate above 128`);
  const [rr] = at(slices.right, SLICE, SLICE - 2, 0);
  assert.ok(rr < 116, `right-rim R ${rr} should deviate below 128`);
  // Corners outside the rounded rect are neutral — clipToShape.
  assert.deepEqual(at(slices.topLeft, SLICE, 1, 1), [128, 128, 128], 'TL outside not neutral');
  // Specular sheen pools toward sheenAngle 45° (TL/BR diagonal): the TL corner
  // catches the light, the TR corner does not. Scan each corner's diagonal for
  // its peak rather than sampling one pixel — the sheen dies within
  // SHEEN_WIDTH of the contour, so a fixed sample can miss the band entirely
  // and compare two points that both only see the near-symmetric glow.
  const diagonalPeak = (buf, mirrored) => {
    let peak = 0;
    for (let i = 0; i < SLICE; i += 1) {
      const x = mirrored ? SLICE - 1 - i : i;
      const b = at(buf, SLICE, x, i)[2];
      if (b > peak) peak = b;
    }
    return peak;
  };
  const bTL = diagonalPeak(slices.topLeft, false);
  const bTR = diagonalPeak(slices.topRight, true);
  assert.ok(bTL > 128, `TL corner B ${bTL} should be lifted above 128`);
  assert.ok(bTL > bTR + 4, `TL corner B ${bTL} should outrank TR ${bTR} (45° sheen)`);
  return { centre: [cr, cg, cb], leftRimR: lr, rightRimR: rr, bTL, bTR };
}

const DIMS = {
  topLeft: [SLICE, SLICE],
  topRight: [SLICE, SLICE],
  bottomLeft: [SLICE, SLICE],
  bottomRight: [SLICE, SLICE],
  top: [1, SLICE],
  bottom: [1, SLICE],
  left: [SLICE, 1],
  right: [SLICE, 1],
};

const field = generateField();
const slices = sliceField(field);
const stats = verify(field, slices);

const uris = {};
let totalBytes = 0;
for (const [name, rgba] of Object.entries(slices)) {
  const [w, h] = DIMS[name];
  const png = encodePng(rgba, w, h);
  totalBytes += png.length;
  uris[name] = `data:image/png;base64,${png.toString('base64')}`;
}

const module = `// GENERATED by scripts/generate-glass-map.mjs — do not edit by hand.
// Nine-slice SDF displacement map for the Liquid Glass Chromium-only
// refraction filter. Math ported from samasante/liquid-glass (MIT, © 2026
// Sam Asante). R/G = X/Y displacement around 128, B = specular mask.
//
// Corners are ${SLICE}×${SLICE}; edge strips are one pixel along the axis the
// filter stretches them on. The centre needs no image — the filter floods it
// neutral. GLASS_SLICE is the corner size in CSS pixels and MUST match the
// subregion maths in glass-refract-defs.tsx.
export const GLASS_SLICE = ${SLICE};

export const GLASS_REFRACT_SLICES = {
${Object.entries(uris)
  .map(([name, uri]) => `  ${name}:\n    '${uri}',`)
  .join('\n')}
} as const;
`;

const outFlag = process.argv.indexOf('--out');
if (outFlag !== -1 && process.argv[outFlag + 1]) {
  const file = process.argv[outFlag + 1];
  writeFileSync(file, module);
  console.error(
    `wrote ${file} (${Object.keys(uris).length} slices, ${(totalBytes / 1024).toFixed(1)}KB PNG total, ${(module.length / 1024).toFixed(1)}KB module)`,
  );
} else {
  console.log(module);
}
console.error(
  `checks: centre=${stats.centre} leftRimR=${stats.leftRimR} rightRimR=${stats.rightRimR} bTL=${stats.bTL} bTR=${stats.bTR}`,
);
