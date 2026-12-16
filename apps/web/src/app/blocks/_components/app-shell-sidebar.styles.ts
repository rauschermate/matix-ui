import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight, letterSpacing } from '@matixui/tokens/typography.stylex';

const MOBILE = '@media (max-width: 767px)';
const NARROW = '@media (max-width: 1100px)';
// The docs preview frame sets --shell-height. In your app, 100dvh applies.
const SHELL_HEIGHT = 'var(--shell-height, 100dvh)';

export const styles = stylex.create({
  shell: {
    display: 'flex',
    minHeight: SHELL_HEIGHT,
    backgroundColor: colors.bgSubtle,
    color: colors.fgBase,
  },
  sidebar: {
    display: { default: 'flex', [MOBILE]: 'none' },
    position: 'sticky',
    top: 0,
    height: SHELL_HEIGHT,
  },
  drawerSidebar: {
    width: '100%',
    borderInlineEndWidth: 0,
  },
  brand: {
    justifyContent: 'center',
    height: '56px',
    paddingBlock: 0,
  },
  brandItem: {
    gap: spacing['2.5'],
    color: colors.fgBase,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.tight,
  },
  logoMark: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    width: '24px',
    height: '24px',
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    color: colors.onPrimary,
  },
  footer: {
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: colors.border,
  },
  avatar: {
    width: '24px',
    height: '24px',
    fontSize: '10px',
  },
  userCard: {
    height: 'auto',
    paddingBlock: spacing['1.5'],
  },
  userText: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minWidth: 0,
  },
  userName: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userEmail: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.normal,
    color: colors.fgMuted,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userMenu: {
    minWidth: '200px',
  },
  drawer: {
    width: '280px',
    padding: 0,
  },
  content: {
    flexGrow: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
  },
  topBar: {
    position: 'sticky',
    top: 0,
    // The charts create stacking contexts, so the bar needs its own layer above them.
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
    height: '56px',
    paddingInline: spacing['3'],
    backgroundColor: colors.bgBase,
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: colors.border,
  },
  topBarDivider: {
    height: '16px',
    alignSelf: 'center',
  },
  mobileOnly: {
    display: { default: 'none', [MOBILE]: 'inline-flex' },
  },
  desktopOnly: {
    display: { default: 'inline-flex', [MOBILE]: 'none' },
  },
  main: {
    flexGrow: 1,
    padding: { default: spacing['8'], [MOBILE]: spacing['4'] },
  },
  pageTitle: {
    margin: 0,
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.tight,
  },
  pageHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['4'],
  },
  pageSubtitle: {
    margin: 0,
    marginTop: spacing['1'],
    fontSize: fontSize.sm,
    color: colors.fgMuted,
  },
  statGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: spacing['4'],
    marginTop: spacing['6'],
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['2'],
  },
  statLabel: {
    fontSize: fontSize.sm,
    color: colors.fgMuted,
  },
  statRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
  },
  statValue: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.tight,
    color: colors.fgBase,
    fontVariantNumeric: 'tabular-nums',
  },
  chartGrid: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 3fr) minmax(0, 2fr)', [NARROW]: 'minmax(0, 1fr)' },
    gap: spacing['4'],
    marginTop: spacing['4'],
  },
  chartBody: {
    paddingTop: 0,
  },
  tableSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['3'],
    marginTop: spacing['8'],
  },
  sectionTitle: {
    margin: 0,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.tight,
  },
  orderId: {
    fontWeight: fontWeight.medium,
    fontVariantNumeric: 'tabular-nums',
  },
  numeric: {
    textAlign: 'end',
    fontVariantNumeric: 'tabular-nums',
  },
});
