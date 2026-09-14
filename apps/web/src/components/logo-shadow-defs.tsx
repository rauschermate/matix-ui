/**
 * The drop shadow and five inner shadows from the source mark
 * (`public/logo.svg`), exported from Figma and kept verbatim.
 *
 * Rendered once in the root layout rather than inlined per mark: six instances
 * inlining the same filter would put six copies of `id="mtx-logo-shadow"` in
 * the DOM. Same reason GlassRefractDefs lives there.
 *
 * Every primitive works off SourceAlpha, so the one filter serves both inks —
 * the shadows follow the shape, not its fill.
 */
export function LogoShadowDefs() {
  return (
    <svg aria-hidden focusable="false" width={0} height={0} className="logo-shadow-defs">
      <defs>
        <filter
          id="mtx-logo-shadow"
          x="0"
          y="0"
          width="136"
          height="136"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dx="2.125" dy="2.125" />
          <feGaussianBlur stdDeviation="2.125" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.18 0" />
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_mtx" />
          <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_mtx" result="shape" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dx="1.0625" dy="2.125" />
          <feGaussianBlur stdDeviation="3.1875" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.94902 0 0 0 0 0.94902 0 0 0 0 0.94902 0 0 0 0.24 0"
          />
          <feBlend mode="normal" in2="shape" result="effect2_innerShadow_mtx" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dx="1.0625" dy="1.0625" />
          <feGaussianBlur stdDeviation="1.0625" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
          <feBlend mode="normal" in2="effect2_innerShadow_mtx" result="effect3_innerShadow_mtx" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dx="0.53125" dy="0.53125" />
          <feGaussianBlur stdDeviation="1.0625" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.64 0" />
          <feBlend mode="normal" in2="effect3_innerShadow_mtx" result="effect4_innerShadow_mtx" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dx="-0.53125" dy="-1.0625" />
          <feGaussianBlur stdDeviation="1.0625" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.32 0" />
          <feBlend mode="normal" in2="effect4_innerShadow_mtx" result="effect5_innerShadow_mtx" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dx="-0.53125" dy="-0.53125" />
          <feGaussianBlur stdDeviation="1.0625" />
          <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
          <feBlend mode="normal" in2="effect5_innerShadow_mtx" result="effect6_innerShadow_mtx" />
        </filter>
      </defs>
    </svg>
  );
}
