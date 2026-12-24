import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['2'],
    cursor: 'pointer',
    userSelect: 'none',
  },

  track: {
    boxSizing: 'border-box',
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    width: '40px',
    height: '22px',
    borderRadius: radii.full,
    backgroundColor: {
      default: colors.bgMuted,
    },
    // Theme-driven hooks — themes set --mtx-switch-* on :root[data-theme="..."].
    backgroundImage: {
      default: `var(${hooks.switchImage}, none)`,
      ':hover': `var(${hooks.switchImageHover}, var(${hooks.switchImage}, none))`,
    },
    backdropFilter: {
      default: `var(${hooks.switchBackdropFilter}, none)`,
      ':hover': `var(${hooks.switchBackdropFilterHover}, var(${hooks.switchBackdropFilter}, none))`,
    },
    WebkitBackdropFilter: {
      default: `var(${hooks.switchBackdropFilter}, none)`,
      ':hover': `var(${hooks.switchBackdropFilterHover}, var(${hooks.switchBackdropFilter}, none))`,
    },
    boxShadow: {
      default: `var(${hooks.switchShadow}, none)`,
      ':hover': `var(${hooks.switchShadowHover}, var(${hooks.switchShadow}, none))`,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    borderWidth: '0',
    padding: '2px',
    cursor: 'pointer',
    // The transparent outline is the ring in forced colors. See Button.
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
    flexShrink: 0,
    transitionProperty: 'background-color',
    transitionDuration: { default: '150ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  // `backgroundColor: primary` alone is invisible under a theme that paints a
  // `${hooks.switchImage}` — a background-image always covers the color beneath
  // it. Themes with a material track (Skeuomorphic, Claymorphic) opt into an
  // primary-tinted checked state through these hooks; ones that don't fall back
  // through to their resting image and shadow, unchanged.
  trackChecked: {
    backgroundColor: colors.primary,
    backgroundImage: `var(${hooks.switchImageChecked}, var(${hooks.switchImage}, none))`,
    boxShadow: {
      default: `var(${hooks.switchShadowChecked}, var(${hooks.switchShadow}, none))`,
      ':hover': `var(${hooks.switchShadowCheckedHover}, var(${hooks.switchShadowChecked}, var(${hooks.switchShadow}, none)))`,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  trackDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },

  thumb: {
    display: 'block',
    width: '18px',
    height: '18px',
    borderRadius: radii.full,
    backgroundColor: `var(${hooks.switchThumbBg}, ${String(colors.bgBase)})`,
    boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
    transitionProperty: 'margin-inline-start',
    transitionDuration: { default: '150ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  // A logical margin follows the writing direction. A translateX moves the
  // thumb out of the track under RTL.
  thumbChecked: {
    marginInlineStart: '18px',
  },

  label: {
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },

  // With a description, the track lines up with the label, not the middle of
  // the two-line text block.
  rootWithDescription: {
    alignItems: 'flex-start',
  },

  text: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    minWidth: 0,
    overflowWrap: 'anywhere',
  },

  description: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },
});
