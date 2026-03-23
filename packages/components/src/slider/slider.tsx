'use client';

import { forwardRef } from 'react';
import { Slider as BaseSlider } from '@base-ui-components/react/slider';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './slider.styles';

// ── Types ──────────────────────────────────────────────────────────

interface SliderProps extends Omit<BaseSlider.Root.Props, 'className'> {
  /** Show the current value output label */
  showOutput?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Slider = forwardRef<HTMLDivElement, SliderProps>(
  function Slider(
    { showOutput = false, sx: overrideSx, ...props },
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
          <BaseSlider.Fill
            className={stylex.props(styles.fill).className}
          />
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
        {showOutput && (
          <BaseSlider.Output
            className={stylex.props(styles.output).className}
          />
        )}
      </BaseSlider.Root>
    );
  }
);
