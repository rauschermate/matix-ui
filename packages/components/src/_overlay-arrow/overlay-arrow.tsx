import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLProps, ReactElement } from 'react';
import { styles } from './overlay-arrow.styles';

type Side = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';
type PhysicalSide = 'top' | 'bottom' | 'left' | 'right';

// Base UI reports logical sides when the positioner asks for one. The arrow
// only needs a physical edge, and this maps them for left-to-right text.
function physical(side: Side): PhysicalSide {
  if (side === 'inline-start') return 'left';
  if (side === 'inline-end') return 'right';
  return side;
}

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
