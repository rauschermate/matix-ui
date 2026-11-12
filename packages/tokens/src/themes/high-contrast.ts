import * as stylex from '@stylexjs/stylex';
import type { Theme } from '@stylexjs/stylex';
import { colors } from '../colors.stylex';
import { surface } from '../surface.stylex';

const HC = '@media (forced-colors: active)';

/**
 * High-contrast theme for @matix/ui. It is light-only and targets WCAG AAA (7:1 for text).
 *
 * This is a voluntary high-contrast mode. Forced colors (`forced-colors: active`, for
 * example Windows contrast themes) is a separate feature: the base tokens map to system
 * colors there, and every value below repeats its `[HC]` keyword so forced colors still wins.
 *
 * Use this when:
 *   - A user explicitly requests high contrast in your app (e.g., an accessibility toggle)
 *   - You want to support the `prefers-contrast: more` media query
 *   - You need AAA compliance beyond the base AA guarantee
 *
 * Usage:
 *   import { highContrastTokens } from '@matix/tokens/themes/high-contrast';
 *
 *   // Apply to a subtree:
 *   <div {...stylex.props(...highContrastTokens)}>...</div>
 *
 *   // Or activate based on a media query in your app's root component:
 *   const prefersMoreContrast = useMediaQuery('(prefers-contrast: more) and (not (forced-colors: active))');
 *   <div {...stylex.props(...(prefersMoreContrast ? highContrastTokens : []))}>...</div>
 *
 * `highContrastTheme` (colors only) stays for compatibility. Without the surface theme,
 * cards, dialogs and menus keep the default surface, which is dark in a dark OS appearance.
 *
 * Contrast ratios on bgBase (#ffffff) / bgSubtle (#f8f8f8):
 *   fgBase       21:1   / 19.8:1  ✓ AAA
 *   fgSubtle     17.4:1 / 16.4:1  ✓ AAA
 *   fgMuted      7.6:1  / 7.1:1   ✓ AAA
 *   destructive  8.8:1  / 8.3:1   ✓ AAA
 *   success      9.4:1  / 8.8:1   ✓ AAA
 *   warning      9.6:1  / 9.0:1   ✓ AAA
 *   info         11.9:1 / 11.2:1  ✓ AAA
 *   border       4.5:1  / 4.3:1   ✓ 1.4.11
 *
 * Note: StyleX createTheme() has strict static analysis — this file must be imported
 * directly, not re-exported through a barrel, for the compiler to resolve correctly.
 */
export const highContrastTheme: Theme<typeof colors> = stylex.createTheme(colors, {
  // Backgrounds
  bgBase: { default: '#ffffff', [HC]: 'Canvas' },
  bgSubtle: { default: '#f8f8f8', [HC]: 'Canvas' },
  bgMuted: { default: '#ebebeb', [HC]: 'Canvas' },
  bgInverse: { default: '#000000', [HC]: 'Canvas' },

  // Foregrounds
  fgBase: { default: '#000000', [HC]: 'CanvasText' },
  fgSubtle: { default: '#1a1a1a', [HC]: 'CanvasText' },
  fgMuted: { default: '#545454', [HC]: 'GrayText' },
  fgInverse: { default: '#ffffff', [HC]: 'CanvasText' },

  // Primary
  primary: { default: '#000000', [HC]: 'Highlight' },
  onPrimary: { default: '#ffffff', [HC]: 'HighlightText' },
  primaryHover: { default: '#1a1a1a', [HC]: 'Highlight' },
  primaryActive: { default: '#333333', [HC]: 'Highlight' },

  // Semantic
  destructive: { default: '#9b0000', [HC]: 'LinkText' },
  destructiveHover: { default: '#7a0000', [HC]: 'LinkText' },
  destructiveActive: { default: '#5c0000', [HC]: 'LinkText' },
  onDestructive: { default: '#ffffff', [HC]: 'HighlightText' },
  destructiveBg: { default: '#fff0f0', [HC]: 'Canvas' },
  success: { default: '#145214', [HC]: 'LinkText' },
  successBg: { default: '#f0fff0', [HC]: 'Canvas' },
  warning: { default: '#6b3800', [HC]: 'LinkText' },
  warningBg: { default: '#fffbeb', [HC]: 'Canvas' },
  info: { default: '#003087', [HC]: 'LinkText' },
  infoBg: { default: '#f0f4ff', [HC]: 'Canvas' },

  // Borders
  border: { default: '#767676', [HC]: 'CanvasText' },
  borderSubtle: { default: '#999999', [HC]: 'CanvasText' },
  borderStrong: { default: '#000000', [HC]: 'CanvasText' },
  borderFocus: { default: '#000000', [HC]: 'Highlight' },

  // Overlay
  overlay: { default: 'rgba(0,0,0,0.85)', [HC]: 'rgba(0,0,0,0.85)' },
});

export const highContrastSurface: Theme<typeof surface> = stylex.createTheme(surface, {
  bg: { default: '#ffffff', [HC]: 'Canvas' },
  bgSubtle: { default: '#f8f8f8', [HC]: 'Canvas' },
  borderColor: { default: '#767676', [HC]: 'CanvasText' },
});

/** Convenience tuple — spread into stylex.props(). */
export const highContrastTokens: readonly [Theme<typeof colors>, Theme<typeof surface>] = [
  highContrastTheme,
  highContrastSurface,
];
