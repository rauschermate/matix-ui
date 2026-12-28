import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

// The handle writes the pointer offset here during a drag. CSS clamps it.
export const DRAG_WIDTH = '--mtx-sidebar-drag';

// The root sets `data-width` on the DOM, so a drag changes the layout without
// a render. Its own width reads the attribute; the parts inside read it
// through `when.ancestor`. StyleX resolves `when` only inline in `create`,
// hence the repetition.
export const rootMarker = stylex.defaultMarker();

const ICON = '16px';
// The icon stays at the same x in each width, so it does not move when the
// labels appear: half the rail is the edge padding plus half the icon.
const RAIL = `calc(2 * (${String(spacing['2'])} + ${String(spacing['2.5'])}) + ${ICON})`;
const COMPACT = '176px';
const FULL = '264px';

const HOVER_BG = `color-mix(in oklab, ${String(colors.fgBase)} 5%, transparent)`;
const ACTIVE_BG = `color-mix(in oklab, ${String(colors.fgBase)} 10%, transparent)`;

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    boxSizing: 'border-box',
    height: '100%',
    minHeight: 0,
    width: {
      default: `clamp(${RAIL}, var(${DRAG_WIDTH}, ${FULL}), ${FULL})`,
      ':is([data-width="compact"])': `clamp(${RAIL}, var(${DRAG_WIDTH}, ${COMPACT}), ${FULL})`,
      ':is([data-width="rail"])': `clamp(${RAIL}, var(${DRAG_WIDTH}, ${RAIL}), ${FULL})`,
    },
    backgroundColor: `var(${hooks.panelBg}, ${String(colors.bgBase)})`,
    backdropFilter: `var(${hooks.panelBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.panelBackdropFilter}, none)`,
    color: colors.fgBase,
    borderInlineEndWidth: '1px',
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: colors.border,
    transitionProperty: 'width',
    transitionDuration: {
      default: motion.durationModerate,
      ':is([data-resizing])': '0s',
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
    userSelect: { default: null, ':is([data-resizing])': 'none' },
  },

  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    flexShrink: 0,
    padding: spacing['2'],
    overflowX: 'clip',
  },

  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    flexGrow: 1,
    minHeight: 0,
    padding: spacing['2'],
    overflowX: 'hidden',
    overflowY: 'auto',
  },

  footer: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    flexShrink: 0,
    padding: spacing['2'],
    overflowX: 'clip',
  },

  item: {
    fontFamily: 'inherit',
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    height: spacing['7'],
    flexShrink: 0,
    margin: 0,
    paddingBlock: 0,
    paddingInline: spacing['2.5'],
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: radii.md,
    backgroundColor: {
      default: 'transparent',
      ':hover': HOVER_BG,
      ':is([aria-current]:not([aria-current="false"]))': ACTIVE_BG,
    },
    color: {
      default: colors.fgSubtle,
      ':hover': colors.fgBase,
      ':is([aria-current]:not([aria-current="false"]))': colors.fgBase,
    },
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.tight,
    textAlign: 'start',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${String(colors.borderFocus)}`,
      // Forced colors drop the background, so the current item keeps an outline.
      ':is([aria-current]:not([aria-current="false"]))': '1px solid transparent',
    },
    outlineOffset: '-2px',
    transitionProperty: 'background-color, color',
    transitionDuration: { default: motion.durationFast, [NO_MOTION]: '0s' },
    transitionTimingFunction: motion.easingDefault,
    WebkitTapHighlightColor: 'transparent',
  },

  itemDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: ICON,
    height: ICON,
    fontSize: ICON,
    color: 'inherit',
  },

  label: {
    flexGrow: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  // Visually hidden in the rail, so the item keeps its accessible name.
  labelRail: {
    position: {
      default: null,
      [stylex.when.ancestor('[data-width="rail"]')]: 'absolute',
    },
    width: { default: null, [stylex.when.ancestor('[data-width="rail"]')]: '1px' },
    height: { default: null, [stylex.when.ancestor('[data-width="rail"]')]: '1px' },
    clipPath: {
      default: null,
      [stylex.when.ancestor('[data-width="rail"]')]: 'inset(50%)',
    },
  },

  count: {
    display: {
      default: null,
      [stylex.when.ancestor('[data-width="rail"]')]: 'none',
      [stylex.when.ancestor('[data-width="compact"]')]: 'none',
    },
    flexShrink: 0,
    marginInlineStart: 'auto',
    fontSize: fontSize.xs,
    fontWeight: fontWeight.normal,
    fontVariantNumeric: 'tabular-nums',
    color: colors.fgMuted,
  },

  group: {
    display: {
      default: 'flex',
      [stylex.when.ancestor('[data-width="rail"]')]: 'none',
      [stylex.when.ancestor('[data-width="compact"]')]: 'none',
    },
    flexDirection: 'column',
    gap: spacing['0.5'],
    paddingInlineStart: spacing['4'],
  },

  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    flexShrink: 0,
  },

  // In the narrow widths the label is gone, and a line takes its place.
  sectionLabelled: {
    marginBlockStart: spacing['3'],
    paddingBlockStart: {
      default: null,
      [stylex.when.ancestor('[data-width="rail"]')]: spacing['3'],
      [stylex.when.ancestor('[data-width="compact"]')]: spacing['3'],
    },
    borderBlockStartWidth: {
      default: 0,
      [stylex.when.ancestor('[data-width="rail"]')]: '1px',
      [stylex.when.ancestor('[data-width="compact"]')]: '1px',
    },
    borderBlockStartStyle: 'solid',
    borderBlockStartColor: colors.border,
  },

  sectionLabel: {
    fontFamily: 'inherit',
    display: {
      default: 'flex',
      [stylex.when.ancestor('[data-width="rail"]')]: 'none',
      [stylex.when.ancestor('[data-width="compact"]')]: 'none',
    },
    alignItems: 'center',
    gap: spacing['1'],
    alignSelf: 'flex-start',
    maxWidth: '100%',
    boxSizing: 'border-box',
    height: spacing['7'],
    margin: 0,
    paddingBlock: 0,
    paddingInline: spacing['2.5'],
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: radii.md,
    backgroundColor: 'transparent',
    color: colors.fgMuted,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.tight,
    whiteSpace: 'nowrap',
  },

  sectionTrigger: {
    cursor: 'pointer',
    backgroundColor: { default: 'transparent', ':hover': HOVER_BG },
    color: { default: colors.fgMuted, ':hover': colors.fgBase },
    outline: { default: 'none', ':focus-visible': `2px solid ${String(colors.borderFocus)}` },
    outlineOffset: '-2px',
    transitionProperty: 'background-color, color',
    transitionDuration: { default: motion.durationFast, [NO_MOTION]: '0s' },
    transitionTimingFunction: motion.easingDefault,
  },

  sectionText: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  caret: {
    display: 'inline-flex',
    flexShrink: 0,
    transform: { default: null, [RTL]: 'scaleX(-1)' },
  },

  caretIcon: {
    transform: {
      default: 'rotate(-90deg)',
      [stylex.when.ancestor('[data-panel-open]')]: 'none',
    },
    transitionProperty: 'transform',
    transitionDuration: { default: motion.durationNormal, [NO_MOTION]: '0s' },
    transitionTimingFunction: motion.easingDefault,
  },

  panel: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
  },

  // A closed section stays mounted, so the narrow widths can show its items:
  // they have no label to open it with.
  panelClosed: {
    display: {
      default: 'none',
      [stylex.when.ancestor('[data-width="rail"]')]: 'flex',
      [stylex.when.ancestor('[data-width="compact"]')]: 'flex',
    },
  },

  // The line is a background, so the handle needs no child to draw it.
  handle: {
    position: 'absolute',
    insetBlock: 0,
    insetInlineEnd: '-4px',
    zIndex: 1,
    width: '8px',
    cursor: 'col-resize',
    touchAction: 'none',
    backgroundImage: {
      default: 'none',
      ':hover': `linear-gradient(${String(colors.borderStrong)}, ${String(colors.borderStrong)})`,
      ':focus-visible': `linear-gradient(${String(colors.borderFocus)}, ${String(colors.borderFocus)})`,
      [stylex.when.ancestor('[data-resizing]')]:
        `linear-gradient(${String(colors.borderFocus)}, ${String(colors.borderFocus)})`,
    },
    backgroundSize: '2px 100%',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
  },
});
