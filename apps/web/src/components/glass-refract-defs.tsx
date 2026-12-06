'use client';

import { useEffect } from 'react';
import { setRefractionDefsMounted } from '@/lib/use-site-theme';
import { GLASS_REFRACT_SLICES, GLASS_SLICE } from './glass-refract-map';

/**
 * Chromium-only backdrop refraction for glass themes — an SVG displacement
 * filter referenced from `backdrop-filter: ... url(#mtx-glass-refract)`.
 *
 * Filter chain (ported from samasante/liquid-glass, MIT, © 2026 Sam Asante —
 * src/GlassMaterial.tsx; full license text in THIRD_PARTY_LICENSES.md): an SDF
 * displacement map (R/G = X/Y displacement, B = specular mask) is laid over
 * the element, the backdrop is displaced three times at slightly different
 * scales and recombined per RGB channel (chromatic aberration), then the map's
 * B channel is lifted into an additive specular highlight.
 *
 * ── Why nine slices ─────────────────────────────────────────────────────────
 *
 * The map used to be one square image stretched over the whole bounding box.
 * That reads correctly only on a square: the lens was tuned at button scale,
 * so on a 704×202 card its circular rim band stretched into a visible ellipse
 * lying across the middle of the surface.
 *
 * Now the map is assembled per element from nine pieces — four corners at a
 * fixed pixel size, four edge strips stretched along one axis only, and a
 * flooded neutral centre. `primitiveUnits="userSpaceOnUse"` makes every
 * subregion a CSS pixel length, and `calc(100% - Npx)` (which resolves against
 * the FILTERED ELEMENT, not this defs SVG) pins the far corners. The rim
 * therefore reads the same width on a dialog as on a popover, and the
 * displacement `scale` is a constant pixel amount rather than a fraction of
 * the diagonal.
 *
 * Below 2×GLASS_SLICE on an axis the tiles clamp to half the element and meet
 * in the middle (see TILES), so small surfaces degrade to a thinner rim rather
 * than breaking. Control-scale glass (buttons, the pill tab bar) still uses its
 * own plain-blur hook: a three-pass displacement chain is a lot of filter work
 * for an element that size, and the rim would be too thin to read.
 *
 * Not part of the static HTML: there the slice map adds about 19 KB of
 * base64 to each page, and the default theme never uses it. <GlassRefract />
 * (glass-refract.tsx) imports this module on demand and mounts it only while
 * a theme listed in `REFRACTION_FILTERS` (use-site-theme.ts) is active and
 * the bootstrap script has set `data-bfurl="1"` (Blink sniff). Safari/Firefox
 * must never see the url(): there it invalidates the whole backdrop-filter.
 * The mount effect tells the theme store that the filter exists; only then
 * does the store append `url(#mtx-glass-refract)` to the theme's surface.blur
 * token.
 *
 * Base scale 11px; dispersion 0.32 splits it ×1.0704 (R) / ×1.0352 (G) / ×1
 * (B), the reference's 0.22/0.11 spread ratios.
 */
const DISPERSION = 0.32;
const BASE_SCALE = 11; // CSS px
const SCALE_R = BASE_SCALE * (1 + 0.22 * DISPERSION);
const SCALE_G = BASE_SCALE * (1 + 0.11 * DISPERSION);
const SCALE_B = BASE_SCALE;

const ISOLATE_R = '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0';
const ISOLATE_G = '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0';
const ISOLATE_B = '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0';
// Lift the map's B channel into a white specular mask (128 → 0, 255 → 1).
const SHEEN_LIFT = `0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 ${-128 / 255}`;

// Every length is clamped so the layout holds below 2×GLASS_SLICE. Unclamped,
// a 40px-tall popup (a one-item Menu, an empty Combobox) gave the side strips
// a negative height — an error that disables the primitive — and overlapped
// the corners. Clamped, each corner takes at most half the element on each
// axis, the two meet exactly in the middle, and a strip with no room left
// collapses to zero size, which draws nothing.
const S = GLASS_SLICE;
const C = `min(${S}px, 50%)`;
const FAR = `max(50%, calc(100% - ${S}px))`;
const SPAN = `max(0px, calc(100% - ${2 * S}px))`;

/** The nine-slice layout: which tile goes where, in CSS pixel subregions. */
const TILES = [
  { key: 'top', x: C, y: 0, width: SPAN, height: C },
  { key: 'bottom', x: C, y: FAR, width: SPAN, height: C },
  { key: 'left', x: 0, y: C, width: C, height: SPAN },
  { key: 'right', x: FAR, y: C, width: C, height: SPAN },
  { key: 'topLeft', x: 0, y: 0, width: C, height: C },
  { key: 'topRight', x: FAR, y: 0, width: C, height: C },
  { key: 'bottomLeft', x: 0, y: FAR, width: C, height: C },
  { key: 'bottomRight', x: FAR, y: FAR, width: C, height: C },
] as const;

export function GlassRefractDefs() {
  useEffect(() => {
    setRefractionDefsMounted(true);
    return () => setRefractionDefsMounted(false);
  }, []);

  return (
    <svg aria-hidden focusable="false" width={0} height={0} className="glass-refract-defs">
      <defs>
        <filter
          id="mtx-glass-refract"
          primitiveUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          {/* Neutral grey centre — every pixel no tile covers must displace by
              nothing, and transparent black would read as a hard pull. */}
          <feFlood floodColor="rgb(128,128,128)" floodOpacity="1" result="mapBg" />
          {TILES.map((tile) => (
            <feImage
              key={tile.key}
              href={GLASS_REFRACT_SLICES[tile.key]}
              x={tile.x}
              y={tile.y}
              width={tile.width}
              height={tile.height}
              preserveAspectRatio="none"
              result={`tile-${tile.key}`}
            />
          ))}
          {/* One merge rather than eight composites — the tiles are opaque and
              never overlap, so stacking order only has to put them above the
              flood. */}
          <feMerge result="map">
            <feMergeNode in="mapBg" />
            {TILES.map((tile) => (
              <feMergeNode key={tile.key} in={`tile-${tile.key}`} />
            ))}
          </feMerge>
          {/* 3-pass RGB split: displace at three scales, isolate one channel
              each, recombine additively — the chromatic aberration. */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale={SCALE_R}
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feColorMatrix type="matrix" values={ISOLATE_R} result="refractR" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale={SCALE_G}
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feColorMatrix type="matrix" values={ISOLATE_G} result="refractG" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale={SCALE_B}
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feColorMatrix type="matrix" values={ISOLATE_B} result="refractB" />
          <feComposite
            in="refractR"
            in2="refractG"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="1"
            k4="0"
            result="refractRG"
          />
          <feComposite
            in="refractRG"
            in2="refractB"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="1"
            k4="0"
            result="lensOut"
          />
          {/* B-channel specular lift, added over the refracted backdrop. */}
          <feColorMatrix in="map" type="matrix" values={SHEEN_LIFT} result="sheenMask" />
          <feComposite
            in="sheenMask"
            in2="lensOut"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="1"
            k4="0"
          />
        </filter>
      </defs>
    </svg>
  );
}
