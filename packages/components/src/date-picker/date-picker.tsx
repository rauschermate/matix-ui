'use client';

import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { Calendar } from '../calendar';
import type { CalendarLabels } from '../calendar/calendar';
import { activeDayCell, formatShortDate } from '../calendar/date-utils';
import { CalendarIcon } from '../_icons/icons';
import type { CalendarIcons } from '../calendar/calendar';
import { styles as popoverStyles, overlayAnimations } from '../popover/popover.styles';
import { styles } from './date-picker.styles';

// ── Types ──────────────────────────────────────────────────────────

export interface DatePickerLabels extends CalendarLabels {
  /** Name of the popup when the picker has no `aria-label`. Default "Choose date" */
  popup?: string;
  /** Name of the day grid. Default "Calendar" */
  grid?: string;
}

/** Other button attributes, such as `id` and `aria-describedby`, go to the trigger. */
export interface DatePickerProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'className' | 'style' | 'value' | 'defaultValue' | 'onChange' | 'children' | 'disabled' | 'type'
> {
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
  /** Screen-reader text, for translation */
  labels?: DatePickerLabels;
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: CalendarIcons & { trigger?: ReactNode };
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
    'aria-labelledby': ariaLabelledBy,
    size = 'md',
    labels,
    icons,
    sx: overrideSx,
    ...triggerProps
  },
  ref,
) {
  const valueId = useId();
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
        {...triggerProps}
        disabled={disabled}
        // An aria-label or aria-labelledby replaces the button text, so both keep the value.
        aria-label={ariaLabel && selected ? `${ariaLabel}, ${formatValue(selected)}` : ariaLabel}
        aria-labelledby={ariaLabelledBy ? `${ariaLabelledBy} ${valueId}` : undefined}
        {...stylex.props(styles.trigger, styles[size], overrideSx)}
      >
        <span id={valueId} {...stylex.props(selected ? undefined : styles.placeholder)}>
          {selected ? formatValue(selected) : placeholder}
        </span>
        <span {...stylex.props(styles.icon)}>{icons?.trigger ?? <CalendarIcon size={14} />}</span>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner
          sideOffset={6}
          align="start"
          className={stylex.props(popoverStyles.positioner).className}
        >
          <PopoverPrimitive.Popup
            ref={popupRef}
            aria-label={ariaLabel ?? labels?.popup ?? 'Choose date'}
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
              aria-label={labels?.grid}
              labels={labels}
              icons={icons}
              sx={styles.calendarBare}
            />
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
});
