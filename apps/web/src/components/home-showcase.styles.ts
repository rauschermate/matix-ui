import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

const TABLET = '@media (min-width: 720px)';
const DESKTOP = '@media (min-width: 1080px)';
const TABLET_ONLY = '@media (min-width: 720px) and (max-width: 1079.98px)';

export const styles = stylex.create({
  section: {
    maxWidth: '1200px',
    marginInline: 'auto',
    paddingInline: spacing['6'],
    paddingBottom: '120px',
  },

  grid: {
    display: 'grid',
    gap: spacing['4'],
    alignItems: 'start',
    gridTemplateColumns: {
      default: '1fr',
      [TABLET]: 'repeat(2, minmax(0, 1fr))',
      [DESKTOP]: 'repeat(3, minmax(0, 1fr))',
    },
  },

  column: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['4'],
    minWidth: 0,
  },

  // On tablets the third column runs full width under the first two and
  // splits its cards side by side, so no column ends far below the others.
  // A bounded query, because StyleX turns overlapping TABLET/DESKTOP values
  // into ranges that both match at exactly 1080px.
  columnWide: {
    display: { default: 'flex', [TABLET_ONLY]: 'grid' },
    gridTemplateColumns: { default: null, [TABLET_ONLY]: 'repeat(2, minmax(0, 1fr))' },
    alignItems: { default: null, [TABLET_ONLY]: 'start' },
    gridColumn: { default: null, [TABLET_ONLY]: '1 / -1' },
  },

  stack: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['4'],
  },

  stackTight: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['3'],
  },

  pair: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: spacing['3'],
  },

  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['3'],
    fontSize: fontSize.xs,
    color: colors.fgMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },

  dividerLine: {
    flex: 1,
  },

  fullWidth: {
    width: '100%',
  },

  row: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['3'],
  },

  rowText: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    flex: 1,
    minWidth: 0,
  },

  rowTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.fgBase,
    lineHeight: lineHeight.snug,
  },

  rowMeta: {
    fontSize: fontSize.sm,
    color: colors.fgMuted,
    lineHeight: lineHeight.snug,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  roleSelect: {
    width: '112px',
    flexShrink: 0,
  },

  statHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing['3'],
  },

  statValue: {
    fontSize: '30px',
    fontWeight: fontWeight.bold,
    letterSpacing: '-0.02em',
    lineHeight: 1.1,
    fontVariantNumeric: 'tabular-nums',
    color: colors.fgBase,
    marginTop: spacing['1'],
  },

  chart: {
    marginInline: `calc(${String(spacing['2'])} * -1)`,
  },

  calendarBody: {
    display: 'flex',
    justifyContent: 'center',
  },

  // The card already frames the calendar, so its own border would double up.
  calendar: {
    borderWidth: 0,
    padding: 0,
    backgroundColor: 'transparent',
  },

  copyRow: {
    display: 'flex',
    gap: spacing['2'],
  },

  copyInput: {
    flex: 1,
    minWidth: 0,
  },

  footerEnd: {
    justifyContent: 'flex-end',
  },
});
