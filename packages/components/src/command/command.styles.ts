import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  input: {
    display: 'block',
    boxSizing: 'border-box',
    width: '100%',
    // An explicit height, as on Input: Chrome ignores a line height below the font's normal one.
    height: `calc(${String(fontSize.md)} * ${String(lineHeight.none)} + 2 * ${String(spacing['3'])} + 1px)`,
    margin: '0px',
    paddingBlock: spacing['3'],
    paddingInline: spacing['3'],
    fontSize: fontSize.md,
    fontFamily: 'inherit',
    lineHeight: lineHeight.none,
    color: colors.fgBase,
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderBottomWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: 0,
    outline: 'none',
    '::placeholder': {
      color: colors.fgMuted,
    },
  },

  list: {
    boxSizing: 'border-box',
    maxHeight: '320px',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    paddingBlock: spacing['1'],
    outline: 'none',
    ':empty': {
      display: 'none',
    },
  },

  // The highlight moves with the arrow keys while focus stays in the input,
  // so the list must scroll the item into view with a small margin.
  item: {
    paddingBlock: spacing['2'],
    scrollMarginBlock: spacing['1'],
  },

  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: '1em',
    height: '1em',
    color: colors.fgMuted,
  },

  label: {
    flexGrow: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  shortcut: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['1'],
    flexShrink: 0,
    marginInlineStart: 'auto',
  },

  empty: {
    boxSizing: 'border-box',
    paddingInline: spacing['3'],
    textAlign: 'center',
    fontSize: fontSize.base,
    color: colors.fgMuted,
    // Base UI keeps Empty mounted so screen readers announce it. Hidden with
    // `display: none`, it would not announce.
    paddingBlock: { default: spacing['6'], ':empty': '0px' },
  },

  dialogPopup: {
    top: '14vh',
    translate: '-50% 0',
    maxWidth: '640px',
    maxHeight: '72vh',
    padding: '0px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
});
