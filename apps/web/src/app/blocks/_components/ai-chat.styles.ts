import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight } from '@matixui/tokens/typography.stylex';

const NARROW = '@media (max-width: 520px)';
// The docs preview frame sets --shell-height. In your app, 100dvh applies.
const SHELL_HEIGHT = 'var(--shell-height, 100dvh)';
const COLUMN = '720px';

export const styles = stylex.create({
  shell: {
    display: 'flex',
    flexDirection: 'column',
    height: SHELL_HEIGHT,
    backgroundColor: colors.bgBase,
    color: colors.fgBase,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
    flexShrink: 0,
    height: '56px',
    paddingInline: { default: spacing['4'], [NARROW]: spacing['2'] },
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: colors.border,
  },
  title: {
    flexGrow: 1,
    minWidth: 0,
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  modelTrigger: {
    gap: spacing['1'],
  },
  modelIcon: {
    color: colors.fgMuted,
  },
  chat: {
    flexGrow: 1,
    minHeight: 0,
  },
  thread: {
    boxSizing: 'border-box',
    width: '100%',
    maxWidth: COLUMN,
    marginInline: 'auto',
    paddingBlock: spacing['6'],
    paddingInline: { default: spacing['6'], [NARROW]: spacing['4'] },
  },
  suggestions: {
    justifyContent: 'center',
  },
  files: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing['1'],
  },
  composer: {
    boxSizing: 'border-box',
    flexShrink: 0,
    width: '100%',
    maxWidth: COLUMN,
    marginInline: 'auto',
    paddingInline: { default: spacing['6'], [NARROW]: spacing['3'] },
    paddingBottom: spacing['4'],
  },
  note: {
    marginTop: spacing['2'],
    textAlign: 'center',
    fontSize: fontSize.xs,
    color: colors.fgMuted,
  },
});
