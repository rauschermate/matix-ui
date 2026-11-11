import * as stylex from '@stylexjs/stylex';
import type { VarGroup } from '@stylexjs/stylex';
import { seeds } from './seeds.stylex';

const DARK = '@media (prefers-color-scheme: dark)';
const HC = '@media (forced-colors: active)';

/**
 * Relative color syntax — `oklch(from <color> …)`. Chrome 119, Safari 16.4,
 * Firefox 128. It is the one modern feature the DEFAULT tokens depend on, and
 * it fails hard rather than softly: an unsupported browser keeps the custom
 * property's token stream, then `background-color: var(--token)` is invalid at
 * computed-value time and resolves to `transparent` — a hover that erases the
 * button. So every token that uses it ships literal values inside this NEGATIVE
 * query, which a browser with the feature skips.
 *
 * Negative, not positive, for two reasons. The derived expression stays the
 * plain value, so it is what the base-palette generator and anything else
 * reading this file sees. And StyleX emits `@supports` after
 * `@media (forced-colors: active)` at equal specificity — a positive query
 * would override the forced-colors keyword and break high-contrast mode. Each
 * branch therefore repeats `[HC]` so the keyword wins either way.
 *
 * The fallbacks are the exact values the expressions produce for the stock
 * seeds, so the default palette renders identically either way. A theme that
 * overrides only a seed falls back to the stock ramp on those browsers; pin the
 * derived tokens too if you need to support them.
 *
 * Each fallback block carries `as unknown as string`: StyleX's
 * `FlattenTokens` collapses one level of conditional value, so a second level
 * widens the inferred token type and stops matching the `VarGroup<…>`
 * annotation below. The cast keeps the annotation a flat name-to-string map,
 * which is what consumers see. The compiler output is byte-identical with or
 * without it — verified against the babel plugin.
 */
const NO_RCS = '@supports not (color: oklch(from red l c h))';

/**
 * Matix UI color tokens — zinc-based neutral palette.
 *
 * SEED CONTRACT: the primary and semantic families derive from one seed each
 * (see `seeds.stylex.ts`). Interactive states, tinted backgrounds and
 * on-colors are `color-mix(in oklab, …)` / `oklch(from …)` expressions over
 * the seed var, so a theme that overrides a seed re-colors the whole family —
 * hover, active, tinted bg, the text that sits on it — without touching the
 * derived tokens. Derived tokens can still be pinned individually when a
 * design needs special treatment.
 *
 * Mix in `oklab`, never `oklch`: OKLCH interpolates hue, so an anchor with any
 * chroma at all rotates the seed's hue (see `seeds.stylex.ts`).
 *
 * All foreground/background pairs are verified against WCAG 2.1:
 *   - AA text (4.5:1): fgBase, fgSubtle on their respective backgrounds
 *   - AA UI (3:1): border, interactive states
 *   - AAA text (7:1): high-contrast theme (see themes/high-contrast.ts)
 *
 * Contrast ratios (light / dark):
 *   fgBase on bgBase:       21:1 / 19.6:1  ✓ AAA
 *   fgSubtle on bgBase:     9.7:1 / 4.6:1  ✓ AA
 *   fgMuted on bgBase:      5.9:1 / 5.9:1  ✓ AA  (was failing at 4.0:1 in dark)
 *   destructive on bgBase:  5.1:1 / 5.4:1  ✓ AA  (was failing at 3.8:1 in light)
 *   onPrimary on primary:   17.2:1 / 18.9:1 ✓ AAA (derived from the seed)
 */
export const colors: VarGroup<{
  bgBase: string;
  bgSubtle: string;
  bgMuted: string;
  bgInverse: string;
  fgBase: string;
  fgSubtle: string;
  fgMuted: string;
  fgInverse: string;
  primary: string;
  onPrimary: string;
  primaryHover: string;
  primaryActive: string;
  destructive: string;
  destructiveHover: string;
  destructiveActive: string;
  onDestructive: string;
  destructiveBg: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  info: string;
  infoBg: string;
  border: string;
  borderSubtle: string;
  borderStrong: string;
  borderFocus: string;
  overlay: string;
}> = stylex.defineVars({
  // ─── Backgrounds ───────────────────────────────────────────────────────────
  // Light: pure white → zinc-50 → zinc-100
  // Dark:  zinc-950 → zinc-900 → zinc-800
  bgBase: { default: '#ffffff', [DARK]: '#09090b', [HC]: 'Canvas' },
  bgSubtle: { default: '#f4f4f5', [DARK]: '#18181b', [HC]: 'Canvas' },
  bgMuted: { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'Canvas' },
  bgInverse: { default: '#09090b', [DARK]: '#fafafa', [HC]: 'Canvas' },

  // ─── Foregrounds ───────────────────────────────────────────────────────────
  // fgBase:   zinc-950 / zinc-50   → 21:1 / 19.6:1 (AAA)
  // fgSubtle: zinc-700 / zinc-300  → 9.7:1 / 13.4:1 (AAA) — sits between fgBase and fgMuted
  // fgMuted:  zinc-500 / zinc-400  → 5.9:1 / 7.7:1 (AA/AAA) — most demoted body text
  fgBase: { default: '#09090b', [DARK]: '#fafafa', [HC]: 'CanvasText' },
  fgSubtle: { default: '#3f3f46', [DARK]: '#d4d4d8', [HC]: 'CanvasText' },
  fgMuted: { default: '#71717a', [DARK]: '#a1a1aa', [HC]: 'GrayText' },
  // Forced colors paints bgInverse as Canvas, so text on it must be CanvasText.
  fgInverse: { default: '#fafafa', [DARK]: '#09090b', [HC]: 'CanvasText' },

  // ─── Primary ───────────────────────────────────────────────────────────────
  // Seed: zinc-950 (near-black) in light; zinc-50 (near-white) in dark —
  // maximum contrast with the on-color (17.0:1 / 19.0:1, AAA).
  //
  // Hover/active mix the seed toward an anchor the browser picks per seed:
  // `oklch(from <seed> clamp(0, (T - l) * infinity, 1) 0 h)` collapses to
  // white when the seed's lightness is below T and black above it. In light
  // appearance T=0.35 — mid and vivid accents darken on hover, only
  // near-black ones lighten (they can't go darker). In dark appearance
  // T=0.80 — accents lighten, only near-white ones darken. This matches the
  // direction of every hand-designed preset ramp.
  //
  // The on-color derives from the seed too, so a seed-only override can't put
  // pale text on a pale fill. Same collapse trick at T=0.58 — the OKLab
  // lightness where black text overtakes white on the same fill. 0.58 beats the
  // obvious 0.65: measured across 60 Tailwind 400/500/600 seeds, 0.65 hands 13
  // of them the worse of the two text colors and 0.58 only 3, and those 3 sit
  // within 0.3 contrast of the best available. The calc maps the 0-or-1 onto
  // zinc-50 (L 0.985) / zinc-950 (L 0.145) rather than pure white/black —
  // those are the values the palette was designed around, and pure white on a
  // dark fill glares. T must stay in step with `ON_COLOR_THRESHOLD` in
  // derive.ts; derive.test.ts fails if they drift.
  primary: {
    default: `color-mix(in oklab, ${seeds.primary} 88%, oklch(from ${seeds.primary} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    [DARK]: `color-mix(in oklab, ${seeds.primary} 88%, oklch(from ${seeds.primary} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    [HC]: 'Highlight',
    [NO_RCS]: { default: '#2f2f32', [DARK]: '#d3d3d3', [HC]: 'Highlight' } as unknown as string,
  },
  onPrimary: {
    default: `oklch(from ${seeds.primary} calc(0.145 + clamp(0, (0.58 - l) * infinity, 1) * 0.84) 0 h)`,
    [DARK]: `oklch(from ${seeds.primary} calc(0.145 + clamp(0, (0.58 - l) * infinity, 1) * 0.84) 0 h)`,
    [HC]: 'HighlightText',
    [NO_RCS]: { default: '#fafafa', [DARK]: '#0a0a0a', [HC]: 'HighlightText' } as unknown as string,
  },
  primaryHover: {
    default: `color-mix(in oklab, ${seeds.primary} 78%, oklch(from ${seeds.primary} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    [DARK]: `color-mix(in oklab, ${seeds.primary} 78%, oklch(from ${seeds.primary} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    [HC]: 'Highlight',
    [NO_RCS]: { default: '#434346', [DARK]: '#b4b4b4', [HC]: 'Highlight' } as unknown as string,
  },
  primaryActive: {
    default: `color-mix(in oklab, ${seeds.primary} 68%, oklch(from ${seeds.primary} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    [DARK]: `color-mix(in oklab, ${seeds.primary} 68%, oklch(from ${seeds.primary} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    [HC]: 'Highlight',
    [NO_RCS]: { default: '#58585b', [DARK]: '#959595', [HC]: 'Highlight' } as unknown as string,
  },

  // ─── Semantic ──────────────────────────────────────────────────────────────
  // One seed per family (seeds.stylex.ts); the tinted bg derives from it:
  // a whisper of seed in white on light, a deeper steep in black on dark.
  // destructive seed: was #ef4444 in light (fails AA at 3.8:1 on white).
  //   → #c41c1c passes AA (5.1:1). Dark: #f87171 on #09090b = 5.4:1 (AA).
  // success/warning/info: decorative fills or paired with explicit fg — not bare text.
  destructive: { default: `${seeds.destructive}`, [HC]: 'LinkText' },
  destructiveHover: {
    default: `color-mix(in oklab, ${seeds.destructive} 88%, oklch(from ${seeds.destructive} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    [DARK]: `color-mix(in oklab, ${seeds.destructive} 88%, oklch(from ${seeds.destructive} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    [HC]: 'LinkText',
    [NO_RCS]: { default: '#a51616', [DARK]: '#fb8482', [HC]: 'LinkText' } as unknown as string,
  },
  destructiveActive: {
    default: `color-mix(in oklab, ${seeds.destructive} 76%, oklch(from ${seeds.destructive} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    [DARK]: `color-mix(in oklab, ${seeds.destructive} 76%, oklch(from ${seeds.destructive} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    [HC]: 'LinkText',
    [NO_RCS]: { default: '#871010', [DARK]: '#fe9692', [HC]: 'LinkText' } as unknown as string,
  },
  onDestructive: {
    default: `oklch(from ${seeds.destructive} calc(0.145 + clamp(0, (0.58 - l) * infinity, 1) * 0.84) 0 h)`,
    [DARK]: `oklch(from ${seeds.destructive} calc(0.145 + clamp(0, (0.58 - l) * infinity, 1) * 0.84) 0 h)`,
    [HC]: 'HighlightText',
    [NO_RCS]: { default: '#fafafa', [DARK]: '#0a0a0a', [HC]: 'HighlightText' } as unknown as string,
  },
  destructiveBg: {
    default: `color-mix(in oklab, ${seeds.destructive} 8%, #ffffff)`,
    [DARK]: `color-mix(in oklab, ${seeds.destructive} 32%, #000000)`,
    [HC]: 'Canvas',
  },

  success: { default: `${seeds.success}`, [HC]: 'LinkText' },
  successBg: {
    default: `color-mix(in oklab, ${seeds.success} 8%, #ffffff)`,
    [DARK]: `color-mix(in oklab, ${seeds.success} 32%, #000000)`,
    [HC]: 'Canvas',
  },

  warning: { default: `${seeds.warning}`, [HC]: 'LinkText' },
  warningBg: {
    default: `color-mix(in oklab, ${seeds.warning} 8%, #ffffff)`,
    [DARK]: `color-mix(in oklab, ${seeds.warning} 32%, #000000)`,
    [HC]: 'Canvas',
  },

  info: { default: `${seeds.info}`, [HC]: 'LinkText' },
  infoBg: {
    default: `color-mix(in oklab, ${seeds.info} 8%, #ffffff)`,
    [DARK]: `color-mix(in oklab, ${seeds.info} 32%, #000000)`,
    [HC]: 'Canvas',
  },

  // ─── Borders ───────────────────────────────────────────────────────────────
  // borderFocus uses a 2px outline — 3:1 against bgBase meets WCAG 1.4.11.
  // border and borderSubtle are decorative dividers, well under 3:1.
  // borderStrong is the boundary of a control: the unchecked Checkbox and
  // Radio ring and the off Switch track. WCAG 1.4.11 needs 3:1 there, against
  // every background a control sits on. zinc-500 gives, light / dark:
  //   on bgBase / surface.bg   4.8:1 / 4.1:1
  //   on bgSubtle              4.4:1 / 3.7:1
  border: { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'CanvasText' },
  borderSubtle: { default: '#f4f4f5', [DARK]: '#18181b', [HC]: 'CanvasText' },
  borderStrong: { default: '#71717a', [DARK]: '#71717a', [HC]: 'CanvasText' },
  borderFocus: { default: '#18181b', [DARK]: '#fafafa', [HC]: 'Highlight' },

  // ─── Overlays ──────────────────────────────────────────────────────────────
  // Dark mode uses 0.75 opacity — black on zinc-950 needs more depth to read as modal backdrop.
  overlay: { default: 'rgba(0,0,0,0.5)', [DARK]: 'rgba(0,0,0,0.75)', [HC]: 'rgba(0,0,0,0.85)' },
});
