'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import {
  addDays,
  addMonths,
  buildMonthGrid,
  clampToMonth,
  findEnabledDate,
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
import { ChevronLeftIcon, ChevronRightIcon } from '../_icons/icons';
import type { CalendarIcons } from '../calendar/calendar';
import { isRtl } from '../_utils/is-rtl';
import { styles } from './date-range-picker.styles';
import type { CalendarLabels } from '../calendar/calendar';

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
      minDate,
      maxDate,
      isDateDisabled,
      weekStartsOn = 0,
      'aria-label': ariaLabel = 'Date range calendar',
      labels,
      icons,
    },
    ref,
  ) {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState<DateRange>(defaultValue);
    const [hover, setHover] = useState<Date | null>(null);
    const selected = isControlled ? (value ?? EMPTY_RANGE) : internalValue;

    const today = useMemo(() => startOfDay(new Date()), []);
    const isDisabled = useCallback(
      (date: Date): boolean => {
        if (minDate && isBefore(date, minDate)) return true;
        if (maxDate && isAfter(date, maxDate)) return true;
        if (isDateDisabled?.(date)) return true;
        return false;
      },
      [minDate, maxDate, isDateDisabled],
    );

    const [focusedDate, setFocusedDate] = useState<Date>(() =>
      findEnabledDate(selected.from ?? today, isDisabled),
    );
    const [viewMonth, setViewMonth] = useState<Date>(() =>
      startOfMonth(selected.from ?? focusedDate),
    );
    const shouldFocusRef = useRef(false);
    const gridRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (!shouldFocusRef.current) return;
      shouldFocusRef.current = false;
      gridRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    }, [focusedDate]);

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
          case 'ArrowLeft':
          case 'ArrowRight': {
            // The grid mirrors in RTL, so ArrowLeft moves to the next day there.
            const forward = (event.key === 'ArrowRight') !== isRtl(event.currentTarget);
            next = addDays(focusedDate, forward ? 1 : -1);
            break;
          }
          case 'ArrowUp':
            next = addDays(focusedDate, -7);
            break;
          case 'ArrowDown':
            next = addDays(focusedDate, 7);
            break;
          case 'PageUp':
            next = addMonths(focusedDate, event.shiftKey ? -12 : -1);
            break;
          case 'PageDown':
            next = addMonths(focusedDate, event.shiftKey ? 12 : 1);
            break;
          case 'Home':
            next = addDays(focusedDate, -((focusedDate.getDay() - weekStartsOn + 7) % 7));
            break;
          case 'End':
            next = addDays(focusedDate, 6 - ((focusedDate.getDay() - weekStartsOn + 7) % 7));
            break;
          case 'Enter':
          case ' ':
            event.preventDefault();
            pick(focusedDate);
            return;
          default:
            return;
        }
        event.preventDefault();
        shouldFocusRef.current = true;
        setFocusedDate(next);
        if (!isSameMonth(next, viewMonth)) setViewMonth(startOfMonth(next));
      },
      [focusedDate, viewMonth, pick, weekStartsOn],
    );

    const changeMonth = (delta: number) => {
      const month = addMonths(viewMonth, delta);
      setViewMonth(month);
      setFocusedDate(findEnabledDate(clampToMonth(focusedDate, month), isDisabled, month));
    };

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
            aria-label={labels?.previousMonth ?? 'Previous month'}
            onClick={() => changeMonth(-1)}
            {...stylex.props(styles.navButton)}
          >
            <span {...stylex.props(styles.navIcon)}>
              {icons?.previous ?? <ChevronLeftIcon size={14} />}
            </span>
          </button>
          <div aria-live="polite" aria-atomic="true" {...stylex.props(styles.title)}>
            {formatMonthYear(viewMonth)}
          </div>
          <button
            type="button"
            aria-label={labels?.nextMonth ?? 'Next month'}
            onClick={() => changeMonth(1)}
            {...stylex.props(styles.navButton)}
          >
            <span {...stylex.props(styles.navIcon)}>
              {icons?.next ?? <ChevronRightIcon size={14} />}
            </span>
          </button>
        </div>

        <div
          ref={gridRef}
          role="grid"
          aria-label={ariaLabel}
          onKeyDown={handleKeyDown}
          {...stylex.props(styles.grid)}
        >
          <div role="row" {...stylex.props(styles.row)}>
            {weekdayLabels.map((label) => (
              <div
                key={label}
                role="columnheader"
                aria-label={label}
                {...stylex.props(styles.weekday)}
              >
                {label.slice(0, 2)}
              </div>
            ))}
          </div>

          {Array.from({ length: Math.ceil(cells.length / 7) }, (_, w) => (
            <div role="row" key={w} {...stylex.props(styles.row)}>
              {cells.slice(w * 7, w * 7 + 7).map((date) => {
                const outside = !isSameMonth(date, viewMonth);
                const isToday = isSameDay(date, today);
                const disabled = isDisabled(date);
                const focused = isSameDay(date, focusedDate);
                const isStart = rangeStart != null && isSameDay(date, rangeStart);
                const isEnd = rangeEnd != null && isSameDay(date, rangeEnd);
                const inRange = isInRange(date, rangeStart, rangeEnd) && !isStart && !isEnd;
                // The hover preview only styles the cells. AT hears the committed range.
                const committed =
                  selected.from != null &&
                  (selected.to == null
                    ? isSameDay(date, selected.from)
                    : isInRange(date, selected.from, selected.to));
                const singleEndpoint =
                  rangeStart != null &&
                  rangeEnd != null &&
                  isSameDay(rangeStart, rangeEnd) &&
                  isStart;

                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    role="gridcell"
                    tabIndex={focused ? 0 : -1}
                    aria-label={formatLongDate(date)}
                    aria-selected={committed}
                    aria-current={isToday ? 'date' : undefined}
                    // No native `disabled`: a disabled button cannot take focus,
                    // and arrow keys can land on a disabled day. `pick` rejects it.
                    aria-disabled={disabled || undefined}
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
          ))}
        </div>
      </div>
    );
  },
);
