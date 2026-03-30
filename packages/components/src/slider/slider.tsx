'use client';

import { forwardRef } from 'react';
import { Slider as SliderPrimitive } from '@base-ui-components/react/slider';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './slider.styles';

// ── Types ──────────────────────────────────────────────────────────

interface SliderProps extends Omit<SliderPrimitive.Root.Props, 'className'> {
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Slider = forwardRef<HTMLDivElement, SliderProps>(
  function Slider(
    { sx: overrideSx, ...props },
    ref
  ) {
    const isVertical = props.orientation === 'vertical';

    return (
      <SliderPrimitive.Root
        ref={ref}
        {...props}
        className={stylex.props(
          styles.root,
          isVertical && styles.rootVertical,
          overrideSx,
        ).className}
      >
        <SliderPrimitive.Track
          className={stylex.props(
            styles.track,
            isVertical && styles.trackVertical,
          ).className}
        >
          <SliderPrimitive.Thumb
            className={(state) =>
              stylex.props(
                styles.thumb,
                state.focusVisible && styles.thumbFocusVisible,
                state.disabled && styles.thumbDisabled,
              ).className
            }
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Root>
    );
  }
);
