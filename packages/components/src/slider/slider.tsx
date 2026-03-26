'use client';

import { forwardRef } from 'react';
import { Slider as BaseSlider } from '@base-ui-components/react/slider';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './slider.styles';

// ── Types ──────────────────────────────────────────────────────────

interface SliderProps extends Omit<BaseSlider.Root.Props, 'className'> {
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
      <BaseSlider.Root
        ref={ref}
        {...props}
        className={stylex.props(
          styles.root,
          isVertical && styles.rootVertical,
          overrideSx,
        ).className}
      >
        <BaseSlider.Track
          className={stylex.props(
            styles.track,
            isVertical && styles.trackVertical,
          ).className}
        >
          <BaseSlider.Thumb
            className={(state) =>
              stylex.props(
                styles.thumb,
                state.focusVisible && styles.thumbFocusVisible,
                state.disabled && styles.thumbDisabled,
              ).className
            }
          />
        </BaseSlider.Track>
      </BaseSlider.Root>
    );
  }
);
