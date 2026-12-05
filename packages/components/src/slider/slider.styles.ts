import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';

const HC = '@media (forced-colors: active)';

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    height: '20px',
    touchAction: 'none',
    userSelect: 'none',
  },

  rootVertical: {
    flexDirection: 'column',
    width: '20px',
    height: '200px',
  },

  control: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },

  controlVertical: {
    flexDirection: 'column',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },

  track: {
    position: 'relative',
    flexGrow: 1,
    height: '4px',
    backgroundColor: colors.bgMuted,
    // Theme-driven hooks — themes set --mtx-slider-* on :root[data-theme="..."].
    backgroundImage: `var(${hooks.sliderTrackImage}, none)`,
    boxShadow: `var(${hooks.sliderTrackShadow}, none)`,
    borderRadius: radii.full,
    overflow: 'hidden',
    // Forced colors drops the track fill; an edge shows the full range.
    outline: { default: null, [HC]: '1px solid' },
  },

  trackVertical: {
    width: '4px',
    height: '100%',
    flexGrow: 1,
  },

  indicator: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
  },

  thumb: {
    boxSizing: 'border-box',
    position: 'absolute',
    display: 'block',
    width: '18px',
    height: '18px',
    borderRadius: radii.full,
    backgroundColor: colors.bgBase,
    borderWidth: '2px',
    borderStyle: 'solid',
    borderColor: colors.primary,
    // Focus lands on the range input inside the thumb, not on the thumb. The
    // transparent outline is the ring in forced colors.
    outline: { default: 'none', ':has(:focus-visible)': '2px solid transparent' },
    outlineOffset: '2px',
    cursor: 'pointer',
    backgroundImage: `var(${hooks.sliderThumbImage}, none)`,
    boxShadow: {
      default: `var(${hooks.sliderThumbShadow}, 0 1px 3px rgba(0,0,0,0.15))`,
      ':has(:focus-visible)': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    transitionProperty: 'box-shadow',
    transitionDuration: '150ms',
  },

  thumbDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },

  output: {
    fontSize: fontSize.xs,
    color: colors.fgMuted,
    marginInlineStart: spacing['2'],
    minWidth: '28px',
    textAlign: 'end',
  },
});
