import * as stylex from '@stylexjs/stylex';

export const DOCK_HEIGHT = 96;
const NARROW = '@media (max-width: 639px)';

export const styles = stylex.create({
  // The preview runs under the translucent dock; this keeps its end in view.
  previewInset: {
    paddingBottom: `calc(32px + ${DOCK_HEIGHT}px + env(safe-area-inset-bottom))`,
  },
  dock: {
    position: 'fixed',
    insetInline: 0,
    bottom: 0,
    zIndex: 40,
    display: 'flex',
    alignItems: 'stretch',
    height: `calc(${DOCK_HEIGHT}px + env(safe-area-inset-bottom))`,
    paddingBottom: 'env(safe-area-inset-bottom)',
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--border)',
    // Matches the site header, so the dock reads as page chrome on every theme.
    backgroundColor: 'color-mix(in srgb, var(--bg-base) 80%, transparent)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    color: 'var(--fg-base)',
  },
  scroll: {
    flex: 1,
    minWidth: 0,
  },
  viewport: {
    scrollSnapType: 'x proximity',
    scrollPaddingInline: 16,
  },
  track: {
    display: 'flex',
    width: 'max-content',
    height: '100%',
    paddingInline: 4,
  },
  tile: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 8,
    flexShrink: 0,
    paddingInline: 16,
    // Room for the overlay scrollbar under the controls.
    paddingBottom: 6,
    scrollSnapAlign: 'start',
    borderRightWidth: 1,
    borderRightStyle: 'solid',
    borderRightColor: 'var(--border)',
    ':last-child': {
      borderRightWidth: 0,
    },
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
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--border)',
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
    width: 168,
  },
  presetSelect: {
    width: 148,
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
    width: 176,
  },
  stepper: {
    width: 132,
  },
  hexField: {
    width: 84,
  },
});
