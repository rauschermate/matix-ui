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
import type { CalendarLabels } from '../calendar/calendar';
import { activeDayCell, formatShortDate } from '../calendar/date-utils';
import { CalendarIcon } from '../_icons/icons';
import type { CalendarIcons } from '../calendar/calendar';
import { styles as popoverStyles, overlayAnimations } from '../popover/popover.styles';
import { DateRangeCalendar, type DateRange } from './date-range-calendar';
import { styles } from './date-range-picker.styles';

export type { DateRange };

export interface DateRangePickerLabels extends CalendarLabels {
  /** Name of the popup when the picker has no `aria-label`. Default "Choose date range" */
  popup?: string;
  /** Name of the day grid. Default "Date range calendar" */
  grid?: string;
}

/** Other button attributes, such as `id` and `aria-describedby`, go to the trigger. */
export interface DateRangePickerProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'className' | 'style' | 'value' | 'defaultValue' | 'onChange' | 'children' | 'disabled' | 'type'
> {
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
  /** Screen-reader text, for translation */
  labels?: DateRangePickerLabels;
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: CalendarIcons & { trigger?: ReactNode };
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
          {...triggerProps}
          disabled={disabled}
          // An aria-label or aria-labelledby replaces the button text, so both keep the value.
          aria-label={ariaLabel && label ? `${ariaLabel}, ${label}` : ariaLabel}
          aria-labelledby={ariaLabelledBy ? `${ariaLabelledBy} ${valueId}` : undefined}
          {...stylex.props(styles.trigger, styles[size], overrideSx)}
        >
          <span id={valueId} {...stylex.props(label ? undefined : styles.placeholder)}>
            {label ?? placeholder}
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
              aria-label={ariaLabel ?? labels?.popup ?? 'Choose date range'}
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
                aria-label={labels?.grid}
                labels={labels}
                icons={icons}
              />
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);
