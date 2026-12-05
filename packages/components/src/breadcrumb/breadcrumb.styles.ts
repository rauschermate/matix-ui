import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

// Consumer CSS tooling lowers `:dir(rtl)` to a `:lang()` list for older
// targets, which ignores the `dir` attribute. An ancestor attribute test works
// everywhere.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

export const styles = stylex.create({
  root: {
    fontSize: fontSize.sm,
    color: colors.fgMuted,
    lineHeight: lineHeight.normal,
  },

  list: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing['1.5'],
    margin: '0px',
    paddingInlineStart: '0px',
    listStyle: 'none',
    wordBreak: 'break-word',
  },

  // Content sites style every `li`; the gap does the spacing here.
  item: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1.5'],
    margin: '0px',
  },

  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1'],
    color: colors.fgMuted,
    textDecoration: 'none',
    borderRadius: radii.sm,
    transitionProperty: 'color',
    transitionDuration: '100ms',
    transitionTimingFunction: 'ease',
    outline: 'none',
    ':hover': {
      color: colors.fgBase,
    },
    // The transparent outline is the ring in forced colors. See Button.
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.borderFocus)}`,
      outline: '2px solid transparent',
    },
  },

  page: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1'],
    color: colors.fgBase,
    fontWeight: fontWeight.medium,
  },

  separator: {
    display: 'inline-flex',
    alignItems: 'center',
    margin: '0px',
    color: colors.fgMuted,
    userSelect: 'none',
  },

  // A block icon stays centred if an `sx` replaces the separator's display.
  separatorIcon: {
    display: 'block',
    transform: { default: 'none', [RTL]: 'scaleX(-1)' },
  },

  separatorDefault: {
    width: '14px',
    height: '14px',
    flexShrink: 0,
  },

  ellipsis: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    color: colors.fgMuted,
    userSelect: 'none',
  },

  ellipsisDots: {
    width: '14px',
    height: '14px',
  },
});
