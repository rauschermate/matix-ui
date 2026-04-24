'use client';

import { forwardRef, useCallback, useState } from 'react';
import { Popover as PopoverPrimitive } from '@base-ui-components/react/popover';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { formatShortDate } from '../calendar/date-utils';
import { styles as popoverStyles, overlayAnimations } from '../popover/popover.styles';
import { DateRangeCalendar, type DateRange } from './date-range-calendar';
import { styles } from './date-range-picker.styles';

export type { DateRange };

export interface DateRangePickerProps {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
  placeholder?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  weekStartsOn?: 0 | 1;
  formatValue?: (date: Date) => string;
  'aria-label'?: string;
  sx?: StyleXStyles;
}

const EMPTY_RANGE: DateRange = { from: null, to: null };

export const DateRangePicker = forwardRef<HTMLButtonElement, DateRangePickerProps>(
  function DateRangePicker(
    {
      value,
      defaultValue = EMPTY_RANGE,
      onValueChange,
      placeholder = 'Pick a date range',
      disabled,
      minDate,
      maxDate,
      isDateDisabled,
      weekStartsOn = 0,
      formatValue = formatShortDate,
      'aria-label': ariaLabel,
      sx: overrideSx,
    },
    ref,
  ) {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState<DateRange>(defaultValue);
    const [open, setOpen] = useState(false);
    const selected = isControlled ? value ?? EMPTY_RANGE : internalValue;

    const { animate } = useMatixConfig();
    const shouldAnimate = animate !== false;

    const handleChange = useCallback(
      (range: DateRange) => {
        if (!isControlled) setInternalValue(range);
        onValueChange?.(range);
        if (range.from && range.to) setOpen(false);
      },
      [isControlled, onValueChange],
    );

    const label =
      selected.from && selected.to
        ? `${formatValue(selected.from)} – ${formatValue(selected.to)}`
        : selected.from
          ? `${formatValue(selected.from)} – …`
          : null;

    return (
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger
          ref={ref}
          disabled={disabled}
          aria-label={ariaLabel}
          {...stylex.props(styles.trigger, overrideSx)}
        >
          <span {...stylex.props(label ? undefined : styles.placeholder)}>
            {label ?? placeholder}
          </span>
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" {...stylex.props(styles.icon)}>
            <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
            <path d="M2.5 6.5H13.5M5.5 2V5M10.5 2V5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          </svg>
        </PopoverPrimitive.Trigger>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner sideOffset={6} align="start">
            <PopoverPrimitive.Popup
              {...stylex.props(
                popoverStyles.popup,
                shouldAnimate && overlayAnimations.popup,
              )}
            >
              <DateRangeCalendar
                value={selected}
                onValueChange={handleChange}
                minDate={minDate}
                maxDate={maxDate}
                isDateDisabled={isDateDisabled}
                weekStartsOn={weekStartsOn}
              />
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);
