import * as stylex from '@stylexjs/stylex';
import type { VarGroup } from '@stylexjs/stylex';

const DARK = '@media (prefers-color-scheme: dark)';
const HC = '@media (forced-colors: active)';

/**
 * Matix UI surface tokens — visual properties for elevated surface components.
 *
 * Surface components: Card, Dialog, Popover, Menu, Toast, Select dropdown.
 * Non-surface elements (Button, Input, Badge) continue using colors.*.
 *
 * Defaults produce the current "modern" look (solid backgrounds, no blur).
 * Themes override these to produce different visual styles:
 *   - Liquid Glass: semi-transparent bg + backdrop-filter blur
 *   - Future themes: neomorphic shadows, brutalist borders, etc.
 *
 * The `blur` token defaults to `none` — zero GPU cost in modern theme.
 * Glass themes set it to `blur(20px) saturate(1.8)` etc.
 */
export const surface: VarGroup<{
  bg: string;
  bgSubtle: string;
  blur: string;
  borderColor: string;
  borderWidth: string;
  shadow: string;
  innerGlow: string;
}> = stylex.defineVars({
  /**
   * Surface background. Holds either a color (Modern, Liquid Glass) or a
   * gradient (Skeuomorphic, Claymorphic), which is why every surface component
   * assigns this one token to BOTH `backgroundColor` and `backgroundImage`:
   *
   *   backgroundColor: surface.bg,
   *   backgroundImage: surface.bg,
   *
   * Whichever declaration is invalid for the current value is dropped at
   * computed-value time, so exactly one paints and the component never has to
   * know which kind it got. It looks like a duplicated line and isn't.
   *
   * The `background` shorthand is NOT an alternative — StyleX drops it and
   * emits no CSS at all, silently, leaving the surface with no background.
   * Splitting into separate `bg` / `bgImage` tokens would be the way to make
   * this explicit, at the cost of touching every surface component and theme.
   */
  bg: { default: '#ffffff', [DARK]: '#09090b', [HC]: 'Canvas' },
  bgSubtle: { default: '#f4f4f5', [DARK]: '#18181b', [HC]: 'Canvas' },

  // Backdrop filter — `none` is a no-op (no compositing layer cost)
  blur: { default: 'none', [DARK]: 'none' },

  // Surface border
  borderColor: { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'CanvasText' },
  borderWidth: '1px',

  // Surface shadow — `none` for modern (cards use shadows.* for elevation instead)
  shadow: { default: 'none', [DARK]: 'none' },

  // Inner glow — subtle top-edge highlight for glass refraction effect
  innerGlow: 'none',
});
