import * as stylex from '@stylexjs/stylex';

export const DOCK_HEIGHT = 96;
export const PANEL_WIDTH = 300;
const NARROW = '@media (max-width: 639px)';
// Wide screens keep the controls in a left sidebar; narrower ones use the bottom dock.
const WIDE = '@media (min-width: 1024px)';

export const styles = stylex.create({
  // The preview runs under the translucent dock; this keeps its end in view.
  previewInset: {
    paddingBottom: {
      default: `calc(32px + ${DOCK_HEIGHT}px + env(safe-area-inset-bottom))`,
      [WIDE]: 32,
    },
    paddingInlineStart: {
      default: 32,
      [WIDE]: 32 + PANEL_WIDTH,
    },
  },
  dock: {
    position: 'fixed',
    insetInlineStart: 0,
    insetInlineEnd: { default: 0, [WIDE]: 'auto' },
    top: { default: 'auto', [WIDE]: 'var(--header-height)' },
    bottom: 0,
    zIndex: 40,
    display: 'flex',
    flexDirection: { default: 'row', [WIDE]: 'column' },
    alignItems: 'stretch',
    width: { default: 'auto', [WIDE]: PANEL_WIDTH },
    height: { default: `calc(${DOCK_HEIGHT}px + env(safe-area-inset-bottom))`, [WIDE]: 'auto' },
    paddingBottom: { default: 'env(safe-area-inset-bottom)', [WIDE]: 0 },
    borderTopWidth: { default: 1, [WIDE]: 0 },
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border)',
    borderInlineEndWidth: { default: 0, [WIDE]: 1 },
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: 'var(--border)',
    // Matches the site header, so the dock reads as page chrome on every theme.
    backgroundColor: 'color-mix(in srgb, var(--bg-base) 80%, transparent)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    color: 'var(--fg-base)',
  },
  scroll: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
  },
  viewport: {
    scrollSnapType: { default: 'x proximity', [WIDE]: 'none' },
    scrollPaddingInline: 16,
  },
  track: {
    display: 'flex',
    flexDirection: { default: 'row', [WIDE]: 'column' },
    width: { default: 'max-content', [WIDE]: '100%' },
    height: { default: '100%', [WIDE]: 'auto' },
    paddingInline: { default: 4, [WIDE]: 0 },
    paddingBlock: { default: 0, [WIDE]: 8 },
  },
  tile: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 8,
    flexShrink: 0,
    paddingInline: { default: 16, [WIDE]: 20 },
    paddingTop: { default: 0, [WIDE]: 12 },
    // Room for the overlay scrollbar under the controls.
    paddingBottom: { default: 6, [WIDE]: 12 },
    scrollSnapAlign: 'start',
    borderRightWidth: { default: 1, ':last-child': 0, [WIDE]: 0 },
    borderRightStyle: 'solid',
    borderRightColor: 'var(--border)',
  },
  tileLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    height: 16,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    color: 'var(--fg-muted)',
  },
  tileValue: {
    marginInlineStart: 'auto',
    paddingInlineStart: 8,
    fontFamily: 'var(--font-mono)',
    fontWeight: 400,
    letterSpacing: 0,
    textTransform: 'none',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--fg-base)',
  },
  tileControl: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
  },
  actions: {
    display: 'flex',
    flexShrink: 0,
    borderLeftWidth: { default: 1, [WIDE]: 0 },
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--border)',
    borderTopWidth: { default: 0, [WIDE]: 1 },
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border)',
  },
  exportWide: {
    display: { default: 'flex', [NARROW]: 'none' },
  },
  exportNarrow: {
    display: { default: 'none', [NARROW]: 'flex' },
    alignItems: 'center',
    paddingInline: 12,
    // Lines the button up with the tile controls, which sit under a label.
    paddingTop: 18,
  },
  themeSelect: {
    width: { default: 168, [WIDE]: '100%' },
  },
  presetSelect: {
    width: { default: 148, [WIDE]: '100%' },
  },
  presetLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
  },
  presetSwatch: {
    flexShrink: 0,
    width: 12,
    height: 12,
    borderRadius: '50%',
    // A ring from the text color keeps a dark swatch visible on a dark surface.
    boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--fg-base) 25%, transparent)',
  },
  fontSelect: {
    width: { default: 176, [WIDE]: '100%' },
  },
  stepper: {
    width: { default: 132, [WIDE]: '100%' },
  },
  hexField: {
    width: 84,
  },
  tileAction: {
    display: 'inline-flex',
    marginInlineStart: 'auto',
  },
  // The sidebar groups the chart tiles under a heading. The dock is one row,
  // where the tile labels carry the grouping.
  sectionLabel: {
    display: { default: 'none', [WIDE]: 'block' },
    marginTop: 12,
    paddingInline: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border)',
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--fg-base)',
  },
  swatchRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(8, 26px)',
    gap: 4,
  },
  seriesSwatch: {
    width: 26,
    height: 26,
  },
});
