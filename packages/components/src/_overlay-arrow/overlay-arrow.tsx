import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLProps, ReactElement } from 'react';

type Side = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';
type PhysicalSide = 'top' | 'bottom' | 'left' | 'right';

// Base UI reports logical sides when the positioner asks for one. The arrow
// only needs a physical edge, and this maps them for left-to-right text.
function physical(side: Side): PhysicalSide {
  if (side === 'inline-start') return 'left';
  if (side === 'inline-end') return 'right';
  return side;
}

// The tip is a rotated square that carries the popup's own background and
// border, so it matches gradients and translucent surfaces that an SVG fill
// cannot. The root clips it to the half that sticks out past the popup edge,
// and overlaps the popup border so no border line crosses the base.
const SIZE = 'var(--mtx-arrow-size, 8px)';
const BORDER = 'var(--mtx-arrow-border, 0px)';
const OUTSET = `calc(-1 * (${SIZE} + ${BORDER}))`;

const styles = stylex.create({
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
});

const tipPlacement = {
  top: styles.tipTop,
  bottom: styles.tipBottom,
  left: styles.tipLeft,
  right: styles.tipRight,
};

/** `className` and `render` for a Base UI `*.Arrow` part. `tipSx` paints the tip. */
export function overlayArrowProps(tipSx: StyleXStyles) {
  return {
    className: (state: { side: Side }) => {
      const side = physical(state.side);
      const axis = side === 'top' || side === 'bottom' ? styles.horizontal : styles.vertical;
      return stylex.props(styles.root, axis, styles[side]).className ?? '';
    },
    render: (props: HTMLProps<HTMLDivElement>, state: { side: Side }): ReactElement => (
      <div {...props}>
        <span {...stylex.props(styles.tip, tipPlacement[physical(state.side)], tipSx)} />
      </div>
    ),
  };
}
