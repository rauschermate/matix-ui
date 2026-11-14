import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLProps, ReactElement } from 'react';
import { styles } from './overlay-arrow.styles';

type Side = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';

const rootPlacement = {
  top: styles.top,
  bottom: styles.bottom,
  left: styles.left,
  right: styles.right,
  'inline-start': styles.inlineStart,
  'inline-end': styles.inlineEnd,
};

const tipPlacement = {
  top: styles.tipTop,
  bottom: styles.tipBottom,
  left: styles.tipLeft,
  right: styles.tipRight,
  'inline-start': styles.tipInlineStart,
  'inline-end': styles.tipInlineEnd,
};

/** `className` and `render` for a Base UI `*.Arrow` part. `tipSx` paints the tip. */
export function overlayArrowProps(tipSx: StyleXStyles) {
  return {
    className: (state: { side: Side }) => {
      const axis =
        state.side === 'top' || state.side === 'bottom' ? styles.horizontal : styles.vertical;
      return stylex.props(styles.root, axis, rootPlacement[state.side]).className ?? '';
    },
    render: (props: HTMLProps<HTMLDivElement>, state: { side: Side }): ReactElement => (
      <div {...props}>
        <span {...stylex.props(styles.tip, tipPlacement[state.side], tipSx)} />
      </div>
    ),
  };
}
