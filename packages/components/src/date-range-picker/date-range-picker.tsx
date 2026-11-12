'use client';

import { forwardRef, useCallback, useRef, useState } from 'react';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { activeDayCell, formatShortDate } from '../calendar/date-utils';
import { CalendarIcon } from '../_icons/icons';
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
  /** Trigger size. Each size has the same height as an Input of that size. */
  size?: 'sm' | 'md' | 'lg';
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
      size = 'md',
      sx: overrideSx,
    },
    ref,
  ) {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState<DateRange>(defaultValue);
    const [open, setOpen] = useState(false);
    const selected = isControlled ? (value ?? EMPTY_RANGE) : internalValue;

    const { animate } = useMatixConfig();
    const shouldAnimate = animate !== false;
    const popupRef = useRef<HTMLDivElement>(null);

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
          // An aria-label replaces the button text, so it repeats the value.
          aria-label={ariaLabel && label ? `${ariaLabel}, ${label}` : ariaLabel}
          {...stylex.props(styles.trigger, styles[size], overrideSx)}
        >
          <span {...stylex.props(label ? undefined : styles.placeholder)}>
            {label ?? placeholder}
          </span>
          <CalendarIcon size={14} {...stylex.props(styles.icon)} />
        </PopoverPrimitive.Trigger>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner
            sideOffset={6}
            align="start"
            className={stylex.props(popoverStyles.positioner).className}
          >
            <PopoverPrimitive.Popup
              ref={popupRef}
              aria-label={ariaLabel ?? 'Choose date range'}
              initialFocus={() => activeDayCell(popupRef.current)}
              {...stylex.props(popoverStyles.popup, shouldAnimate && overlayAnimations.popup)}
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
