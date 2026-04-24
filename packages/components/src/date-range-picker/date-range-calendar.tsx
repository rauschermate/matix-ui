'use client';

import { forwardRef, useCallback, useMemo, useState, type KeyboardEvent } from 'react';
import * as stylex from '@stylexjs/stylex';
import {
  addDays,
  addMonths,
  buildMonthGrid,
  formatLongDate,
  formatMonthYear,
  getWeekdayLabels,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
} from '../calendar/date-utils';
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
      minDate,
      maxDate,
      isDateDisabled,
      weekStartsOn = 0,
      'aria-label': ariaLabel = 'Date range calendar',
    },
    ref,
  ) {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState<DateRange>(defaultValue);
    const [hover, setHover] = useState<Date | null>(null);
    const selected = isControlled ? value ?? EMPTY_RANGE : internalValue;

    const today = useMemo(() => startOfDay(new Date()), []);
    const anchorDate = selected.from ?? today;
    const [viewMonth, setViewMonth] = useState<Date>(() => startOfMonth(anchorDate));
    const [focusedDate, setFocusedDate] = useState<Date>(() => selected.from ?? today);

    const isDisabled = useCallback(
      (date: Date): boolean => {
        if (minDate && isBefore(date, minDate)) return true;
        if (maxDate && isAfter(date, maxDate)) return true;
        if (isDateDisabled?.(date)) return true;
        return false;
      },
      [minDate, maxDate, isDateDisabled],
    );

    const commit = useCallback(
      (next: DateRange) => {
        if (!isControlled) setInternalValue(next);
        onValueChange?.(next);
      },
      [isControlled, onValueChange],
    );

    const pick = useCallback(
      (date: Date) => {
        if (isDisabled(date)) return;
        const { from, to } = selected;
        if (!from || (from && to)) {
          commit({ from: date, to: null });
          return;
        }
        if (isBefore(date, from)) {
          commit({ from: date, to: from });
        } else {
          commit({ from, to: date });
        }
      },
      [selected, commit, isDisabled],
    );

    const handleKeyDown = useCallback(
      (event: KeyboardEvent<HTMLDivElement>) => {
        let next: Date | null = null;
        switch (event.key) {
          case 'ArrowLeft': next = addDays(focusedDate, -1); break;
          case 'ArrowRight': next = addDays(focusedDate, 1); break;
          case 'ArrowUp': next = addDays(focusedDate, -7); break;
          case 'ArrowDown': next = addDays(focusedDate, 7); break;
          case 'PageUp': next = addMonths(focusedDate, event.shiftKey ? -12 : -1); break;
          case 'PageDown': next = addMonths(focusedDate, event.shiftKey ? 12 : 1); break;
          case 'Enter':
          case ' ':
            event.preventDefault();
            pick(focusedDate);
            return;
          default: return;
        }
        event.preventDefault();
        setFocusedDate(next);
        if (!isSameMonth(next, viewMonth)) setViewMonth(startOfMonth(next));
      },
      [focusedDate, viewMonth, pick],
    );

    const wso = weekStartsOn;
    const weekdayLabels = useMemo(() => getWeekdayLabels(wso), [wso]);
    const cells = useMemo(() => buildMonthGrid(viewMonth, wso), [viewMonth, wso]);

    const rangeEnd =
      selected.from && !selected.to && hover && !isBefore(hover, selected.from)
        ? hover
        : selected.to;
    const rangeStart =
      selected.from && !selected.to && hover && isBefore(hover, selected.from)
        ? hover
        : selected.from;

    return (
      <div ref={ref} {...stylex.props(styles.rangeCalendar)}>
        <div {...stylex.props(styles.header)}>
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setViewMonth(addMonths(viewMonth, -1))}
            {...stylex.props(styles.navButton)}
          >
            <svg viewBox="0 0 16 16" fill="none" {...stylex.props(styles.navIcon)}>
              <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div aria-live="polite" aria-atomic="true" {...stylex.props(styles.title)}>
            {formatMonthYear(viewMonth)}
          </div>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setViewMonth(addMonths(viewMonth, 1))}
            {...stylex.props(styles.navButton)}
          >
            <svg viewBox="0 0 16 16" fill="none" {...stylex.props(styles.navIcon)}>
              <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div
          role="grid"
          aria-label={ariaLabel}
          onKeyDown={handleKeyDown}
          {...stylex.props(styles.grid)}
        >
          {weekdayLabels.map((label) => (
            <div key={label} role="columnheader" aria-label={label} {...stylex.props(styles.weekday)}>
              {label.slice(0, 2)}
            </div>
          ))}

          {cells.map((date) => {
            const outside = !isSameMonth(date, viewMonth);
            const isToday = isSameDay(date, today);
            const disabled = isDisabled(date);
            const focused = isSameDay(date, focusedDate);
            const isStart = rangeStart != null && isSameDay(date, rangeStart);
            const isEnd = rangeEnd != null && isSameDay(date, rangeEnd);
            const inRange = isInRange(date, rangeStart, rangeEnd) && !isStart && !isEnd;
            const singleEndpoint =
              rangeStart != null && rangeEnd != null && isSameDay(rangeStart, rangeEnd) && isStart;

            return (
              <button
                key={date.toISOString()}
                type="button"
                role="gridcell"
                tabIndex={focused ? 0 : -1}
                aria-label={formatLongDate(date)}
                aria-selected={isStart || isEnd}
                aria-disabled={disabled || undefined}
                disabled={disabled}
                onClick={() => pick(date)}
                onMouseEnter={() => setHover(date)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setFocusedDate(date)}
                {...stylex.props(
                  styles.cell,
                  outside && styles.cellOutside,
                  isToday && !isStart && !isEnd && styles.cellToday,
                  inRange && styles.cellInRange,
                  isStart && !singleEndpoint && styles.cellRangeStart,
                  isEnd && !singleEndpoint && styles.cellRangeEnd,
                  singleEndpoint && styles.cellRangeSingle,
                  disabled && styles.cellDisabled,
                )}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    );
  },
);
