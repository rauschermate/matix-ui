import * as stylex from '@stylexjs/stylex';

// The tip is a rotated square that carries the popup's own background and
// border, so it matches gradients and translucent surfaces that an SVG fill
// cannot. The root clips it to the half that sticks out past the popup edge,
// and overlaps the popup border so no border line crosses the base.
const SIZE = 'var(--mtx-arrow-size, 8px)';
const BORDER = 'var(--mtx-arrow-border, 0px)';
const OUTSET = `calc(-1 * (${SIZE} + ${BORDER}))`;
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

export const styles = stylex.create({
  root: {
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  horizontal: {
    width: `calc(${SIZE} * 2)`,
    height: `calc(${SIZE} + ${BORDER})`,
  },
  vertical: {
    width: `calc(${SIZE} + ${BORDER})`,
    height: `calc(${SIZE} * 2)`,
  },
  top: { bottom: OUTSET },
  bottom: { top: OUTSET },
  left: { right: OUTSET },
  right: { left: OUTSET },
  inlineStart: { insetInlineEnd: OUTSET },
  inlineEnd: { insetInlineStart: OUTSET },

  tip: {
    position: 'absolute',
    boxSizing: 'border-box',
    width: `calc(${SIZE} * 1.4142)`,
    height: `calc(${SIZE} * 1.4142)`,
    transform: 'translate(-50%, -50%) rotate(45deg)',
  },
  tipTop: { top: '0%', left: '50%' },
  tipBottom: { top: '100%', left: '50%' },
  tipLeft: { top: '50%', left: '0%' },
  tipRight: { top: '50%', left: '100%' },
  // The tip transform is physical, so the logical sides flip `left` by direction.
  tipInlineStart: { top: '50%', left: { default: '0%', [RTL]: '100%' } },
  tipInlineEnd: { top: '50%', left: { default: '100%', [RTL]: '0%' } },
});
