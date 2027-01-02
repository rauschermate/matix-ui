'use client';

import { forwardRef, type ReactElement, type RefAttributes } from 'react';
import { Slider as SliderPrimitive } from '@base-ui/react/slider';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './slider.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type SliderValue = number | readonly number[];

interface SliderProps<Value extends SliderValue = number>
  extends
    Omit<SliderPrimitive.Root.Props<Value>, 'className'>,
    Pick<SliderPrimitive.Thumb.Props, 'getAriaLabel' | 'getAriaValueText'> {
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

// `forwardRef` drops the type parameter that gives `onValueChange` a number or an array.
export const Slider = forwardRef<HTMLDivElement, SliderProps<SliderValue>>(function Slider(
  {
    sx: overrideSx,
    // The accessible name belongs on the thumb's input, not the Root div.
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-valuetext': ariaValueText,
    getAriaLabel,
    getAriaValueText,
    ...props
  },
  ref,
) {
  const isVertical = props.orientation === 'vertical';
  const source = props.value ?? props.defaultValue;
  const thumbCount = Array.isArray(source) ? source.length : 1;

  return (
    <SliderPrimitive.Root
      ref={ref}
      {...props}
      {...cx(props, styles.root, isVertical && styles.rootVertical, overrideSx)}
    >
      <SliderPrimitive.Control
        className={(state) =>
          stylex.props(
            styles.control,
            isVertical && styles.controlVertical,
            state.dragging && styles.controlDragging,
          ).className
        }
      >
        <SliderPrimitive.Track
          className={stylex.props(styles.track, isVertical && styles.trackVertical).className}
        >
          <SliderPrimitive.Indicator className={stylex.props(styles.indicator).className} />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbCount }, (_, i) => (
          <SliderPrimitive.Thumb
            key={i}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-valuetext={ariaValueText}
            getAriaLabel={getAriaLabel}
            getAriaValueText={getAriaValueText}
            className={(state) => {
              const isDragging = state.dragging && state.activeThumbIndex === i;
              return stylex.props(
                styles.thumb,
                isVertical && styles.thumbVertical,
                isDragging && styles.thumbDragging,
                isDragging && isVertical && styles.thumbDraggingVertical,
                state.disabled && styles.thumbDisabled,
              ).className;
            }}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}) as <Value extends SliderValue>(
  props: SliderProps<Value> & RefAttributes<HTMLDivElement>,
) => ReactElement;
