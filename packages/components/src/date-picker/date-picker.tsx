'use client';

import { forwardRef, useCallback, useState } from 'react';
import { Popover as PopoverPrimitive } from '@base-ui-components/react/popover';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { Calendar } from '../calendar';
import { formatShortDate } from '../calendar/date-utils';
import { styles as popoverStyles, overlayAnimations } from '../popover/popover.styles';
import { styles } from './date-picker.styles';

// ── Types ──────────────────────────────────────────────────────────

export interface DatePickerProps {
  /** Selected date (controlled) */
  value?: Date | null;
  /** Uncontrolled initial value */
  defaultValue?: Date | null;
  /** Called when user picks a date */
  onValueChange?: (date: Date | null) => void;
  /** Text shown when no date is selected */
  placeholder?: string;
  /** Disable the trigger */
  disabled?: boolean;
  /** Earliest selectable date (inclusive) */
  minDate?: Date;
  /** Latest selectable date (inclusive) */
  maxDate?: Date;
  /** Return true to disable a specific date */
  isDateDisabled?: (date: Date) => boolean;
  /** 0 = Sunday (default), 1 = Monday */
  weekStartsOn?: 0 | 1;
  /** Custom formatter for the trigger label */
  formatValue?: (date: Date) => string;
  /** Accessible label for the trigger */
  'aria-label'?: string;
  /** StyleX override for the trigger */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(
    {
      value,
      defaultValue = null,
      onValueChange,
      placeholder = 'Pick a date',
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
    const [internalValue, setInternalValue] = useState<Date | null>(defaultValue);
    const [open, setOpen] = useState(false);
    const selected = isControlled ? value ?? null : internalValue;

    const { animate } = useMatixConfig();
    const shouldAnimate = animate !== false;

    const handleChange = useCallback(
      (date: Date | null) => {
        if (!isControlled) setInternalValue(date);
        onValueChange?.(date);
        setOpen(false);
      },
      [isControlled, onValueChange],
    );

    return (
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger
          ref={ref}
          disabled={disabled}
          aria-label={ariaLabel}
          {...stylex.props(styles.trigger, overrideSx)}
        >
          <span {...stylex.props(selected ? undefined : styles.placeholder)}>
            {selected ? formatValue(selected) : placeholder}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            {...stylex.props(styles.icon)}
          >
            <rect
              x="2.5"
              y="3.5"
              width="11"
              height="10"
              rx="1.5"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M2.5 6.5H13.5M5.5 2V5M10.5 2V5"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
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
              <Calendar
                value={selected}
                onValueChange={handleChange}
                minDate={minDate}
                maxDate={maxDate}
                isDateDisabled={isDateDisabled}
                weekStartsOn={weekStartsOn}
                sx={styles.calendarBare}
              />
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);
