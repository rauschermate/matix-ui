import { GLASS_REFRACT_MAP } from './glass-refract-map';

/**
 * Chromium-only backdrop refraction for glass themes — an SVG displacement
 * filter referenced from `backdrop-filter: ... url(#mtx-glass-refract)`.
 *
 * Filter chain (ported from samasante/liquid-glass, MIT, © 2026 Sam Asante —
 * src/GlassMaterial.tsx; full license text in THIRD_PARTY_LICENSES.md): a pre-baked SDF displacement map (R/G = X/Y
 * displacement, B = specular mask) is stretched over the element's bounding
 * box, the backdrop is displaced three times at slightly different scales and
 * recombined per RGB channel (chromatic aberration), then the map's B channel
 * is lifted into an additive specular highlight.
 *
 * Rendered once in the root layout for ALL themes: it is defs-only (zero
 * size, aria-hidden) and costs nothing while unreferenced. A theme opts in
 * via `REFRACTION_FILTERS` in use-site-theme.ts, which appends
 * `url(#mtx-glass-refract)` to the theme's surface.blur token — ONLY when the
 * bootstrap script has set `data-bfurl="1"` (Blink sniff). Safari/Firefox
 * must never see the url(): there it invalidates the whole backdrop-filter.
 *
 * `primitiveUnits="objectBoundingBox"` makes the feDisplacementMap `scale`
 * a fraction of the element's bounding box (normalized by the bbox diagonal,
 * per the SVG spec), so one filter reads proportionally on a button and on a
 * card. Base scale 0.05; dispersion 0.32 splits it ×1.0704 (R) / ×1.0352 (G)
 * / ×1 (B), the reference's 0.22/0.11 spread ratios.
 */
const DISPERSION = 0.32;
const BASE_SCALE = 0.05;
const SCALE_R = BASE_SCALE * (1 + 0.22 * DISPERSION);
const SCALE_G = BASE_SCALE * (1 + 0.11 * DISPERSION);
const SCALE_B = BASE_SCALE;

const ISOLATE_R = '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0';
const ISOLATE_G = '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0';
const ISOLATE_B = '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0';
// Lift the map's B channel into a white specular mask (128 → 0, 255 → 1).
const SHEEN_LIFT = `0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 ${-128 / 255}`;

export function GlassRefractDefs() {
  return (
    <svg aria-hidden focusable="false" width={0} height={0} className="glass-refract-defs">
      <defs>
        <filter
          id="mtx-glass-refract"
          primitiveUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB"
        >
          {/* Back the map with neutral grey so the filter-region margin outside
              the feImage doesn't read as transparent-black displacement. */}
          <feFlood floodColor="rgb(128,128,128)" floodOpacity="1" result="mapBg" />
          <feImage
            href={GLASS_REFRACT_MAP}
            x={0}
            y={0}
            width={1}
            height={1}
            preserveAspectRatio="none"
            result="rawMap"
          />
          <feComposite in="rawMap" in2="mapBg" operator="over" result="map" />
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
