'use client';

import { forwardRef, useCallback, useRef, useState } from 'react';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { Calendar } from '../calendar';
import { activeDayCell, formatShortDate } from '../calendar/date-utils';
import { CalendarIcon } from '../_icons/icons';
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
  /** Trigger size. Each size has the same height as an Input of that size. */
  size?: 'sm' | 'md' | 'lg';
  /** StyleX override for the trigger */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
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
    size = 'md',
    sx: overrideSx,
  },
  ref,
) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<Date | null>(defaultValue);
  const [open, setOpen] = useState(false);
  const selected = isControlled ? (value ?? null) : internalValue;
  const popupRef = useRef<HTMLDivElement>(null);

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
        // An aria-label replaces the button text, so it repeats the value.
        aria-label={ariaLabel && selected ? `${ariaLabel}, ${formatValue(selected)}` : ariaLabel}
        {...stylex.props(styles.trigger, styles[size], overrideSx)}
      >
        <span {...stylex.props(selected ? undefined : styles.placeholder)}>
          {selected ? formatValue(selected) : placeholder}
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
            aria-label={ariaLabel ?? 'Choose date'}
            initialFocus={() => activeDayCell(popupRef.current)}
            {...stylex.props(popoverStyles.popup, shouldAnimate && overlayAnimations.popup)}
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
});
