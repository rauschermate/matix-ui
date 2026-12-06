'use client';

import { forwardRef, useState } from 'react';
import type { CalendarIcons, CalendarLabels } from '../calendar/calendar';
import { CalendarGrid } from '../calendar/calendar-grid';
import { styles as calendarStyles } from '../calendar/calendar.styles';
import { isAfter, isBefore, isSameDay } from '../calendar/date-utils';
import { styles } from './date-range-picker.styles';

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

export interface DateRangeCalendarProps {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  weekStartsOn?: 0 | 1;
  'aria-label'?: string;
  /** Screen-reader text, for translation */
  labels?: CalendarLabels;
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: CalendarIcons;
}

const EMPTY_RANGE: DateRange = { from: null, to: null };

function isInRange(date: Date, from: Date | null, to: Date | null): boolean {
  if (!from || !to) return false;
  return !isBefore(date, from) && !isAfter(date, to);
}

export const DateRangeCalendar = forwardRef<HTMLDivElement, DateRangeCalendarProps>(
  function DateRangeCalendar(
    {
      value,
      defaultValue = EMPTY_RANGE,
      onValueChange,
      'aria-label': ariaLabel = 'Date range calendar',
      ...gridProps
    },
    ref,
  ) {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState<DateRange>(defaultValue);
    const [hover, setHover] = useState<Date | null>(null);
    const { from, to } = isControlled ? (value ?? EMPTY_RANGE) : internalValue;

    const pick = (date: Date) => {
      const next: DateRange =
        !from || to
          ? { from: date, to: null }
          : isBefore(date, from)
            ? { from: date, to: from }
            : { from, to: date };
      if (!isControlled) setInternalValue(next);
      onValueChange?.(next);
    };

    const preview = from && !to ? hover : null;
    const previewBefore = preview !== null && from !== null && isBefore(preview, from);
    const rangeStart = previewBefore ? preview : from;
    const rangeEnd = preview && !previewBefore ? preview : to;

    return (
      <CalendarGrid
        {...gridProps}
        rootRef={ref}
        rootSx={calendarStyles.root}
        label={ariaLabel}
        anchor={from}
        onPick={pick}
        range
        onHover={setHover}
        getCell={(date) => {
          const isStart = rangeStart != null && isSameDay(date, rangeStart);
          const isEnd = rangeEnd != null && isSameDay(date, rangeEnd);
          const single = isStart && isEnd;
          return {
            // The hover preview only styles the cells. AT hears the committed range.
            selected:
              from != null && (to == null ? isSameDay(date, from) : isInRange(date, from, to)),
            filled: isStart || isEnd,
            sx: [
              isInRange(date, rangeStart, rangeEnd) && !isStart && !isEnd && styles.cellInRange,
              isStart && !single && styles.cellRangeStart,
              isEnd && !single && styles.cellRangeEnd,
              single && styles.cellRangeSingle,
            ],
          };
        }}
      />
    );
  },
);
