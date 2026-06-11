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
    {
      sx: overrideSx,
      // The accessible name belongs on the thumb's input, not the Root div.
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...props
    },
    ref
  ) {
    const isVertical = props.orientation === 'vertical';
    const source = props.value ?? props.defaultValue;
    const thumbCount = Array.isArray(source) ? source.length : 1;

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
        <SliderPrimitive.Control
          className={stylex.props(
            styles.control,
            isVertical && styles.controlVertical,
          ).className}
        >
          <SliderPrimitive.Track
            className={stylex.props(
              styles.track,
              isVertical && styles.trackVertical,
            ).className}
          >
            <SliderPrimitive.Indicator
              className={stylex.props(styles.indicator).className}
            />
          </SliderPrimitive.Track>
          {Array.from({ length: thumbCount }, (_, i) => (
            <SliderPrimitive.Thumb
              key={i}
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              className={(state) =>
                stylex.props(
                  styles.thumb,
                  state.focusVisible && styles.thumbFocusVisible,
                  state.disabled && styles.thumbDisabled,
                ).className
              }
            />
          ))}
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
    );
  }
);
