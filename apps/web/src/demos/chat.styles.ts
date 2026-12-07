import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  stack: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['3'],
    width: '100%',
    maxWidth: 560,
  },
  frame: {
    boxSizing: 'border-box',
    height: 360,
    overflow: 'hidden',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.bgBase,
  },
  panel: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: 560,
    height: 400,
    overflow: 'hidden',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.bgBase,
  },
  panelHeader: {
    paddingBlock: spacing['3'],
    paddingInline: spacing['4'],
    borderBlockEndWidth: '1px',
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: colors.border,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.fgBase,
  },
  chat: {
    flexGrow: 1,
    minHeight: 0,
  },
  composer: {
    display: 'flex',
    gap: spacing['2'],
    padding: spacing['3'],
    borderBlockStartWidth: '1px',
    borderBlockStartStyle: 'solid',
    borderBlockStartColor: colors.border,
  },
  grow: {
    flexGrow: 1,
    minWidth: 0,
  },
  user: {
    alignSelf: 'flex-end',
    maxWidth: '80%',
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    borderRadius: radii.lg,
    backgroundColor: colors.bgMuted,
    color: colors.fgBase,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    overflowWrap: 'anywhere',
  },
  assistant: {
    color: colors.fgBase,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.relaxed,
    overflowWrap: 'anywhere',
  },
  paragraph: {
    margin: 0,
    marginBlockEnd: { default: spacing['3'], ':last-child': 0 },
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing['2'],
  },
  suggestions: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing['2'],
    marginBlockStart: spacing['3'],
  },
});
