import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';

const HC = '@media (forced-colors: active)';
const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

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

  // Makes the control the backdrop root of the thumb, so a lens refracts only the
  // track. Without it, the lens paints the fill of a glass card a second time.
  controlDragging: {
    willChange: 'opacity',
  },

  track: {
    position: 'relative',
    flexGrow: 1,
    height: `var(${hooks.sliderTrackSize}, 4px)`,
    backgroundColor: `var(${hooks.sliderTrackBg}, ${String(colors.bgMuted)})`,
    // Theme-driven hooks — themes set --mtx-slider-* on :root[data-theme="..."].
    backgroundImage: `var(${hooks.sliderTrackImage}, none)`,
    boxShadow: `var(${hooks.sliderTrackShadow}, none)`,
    borderRadius: radii.full,
    overflow: 'hidden',
    // Forced colors drops the track fill; an edge shows the full range.
    outline: { default: null, [HC]: '1px solid' },
  },

  trackVertical: {
    width: `var(${hooks.sliderTrackSize}, 4px)`,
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
    width: `var(${hooks.sliderThumbWidth}, 18px)`,
    height: `var(${hooks.sliderThumbHeight}, 18px)`,
    borderRadius: radii.full,
    backgroundColor: `var(${hooks.sliderThumbBg}, ${String(colors.bgBase)})`,
    // Forced colors removes the shadow, so a borderless thumb needs its edge back.
    borderWidth: { default: `var(${hooks.sliderThumbBorderWidth}, 2px)`, [HC]: '2px' },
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
    transitionProperty: {
      default: 'box-shadow, background-color, width, height',
      [NO_MOTION]: 'box-shadow, background-color',
    },
    transitionDuration: '150ms',
  },

  thumbVertical: {
    width: `var(${hooks.sliderThumbHeight}, 18px)`,
    height: `var(${hooks.sliderThumbWidth}, 18px)`,
  },

  // Each active hook falls back to its rest hook, so only a theme that opts in
  // changes the thumb while the user drags it.
  thumbDragging: {
    backdropFilter: `var(${hooks.sliderThumbBackdropFilterActive}, none)`,
    width: `var(${hooks.sliderThumbWidthActive}, var(${hooks.sliderThumbWidth}, 18px))`,
    height: `var(${hooks.sliderThumbHeightActive}, var(${hooks.sliderThumbHeight}, 18px))`,
    backgroundColor: `var(${hooks.sliderThumbBgActive}, var(${hooks.sliderThumbBg}, ${String(colors.bgBase)}))`,
    boxShadow: {
      default: `var(${hooks.sliderThumbShadowActive}, var(${hooks.sliderThumbShadow}, 0 1px 3px rgba(0,0,0,0.15)))`,
      ':has(:focus-visible)': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  thumbDraggingVertical: {
    width: `var(${hooks.sliderThumbHeightActive}, var(${hooks.sliderThumbHeight}, 18px))`,
    height: `var(${hooks.sliderThumbWidthActive}, var(${hooks.sliderThumbWidth}, 18px))`,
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
