'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { ChevronLeftIcon, ChevronRightIcon } from '../_icons/icons';
import { isRtl } from '../_utils/is-rtl';
import type { CalendarIcons, CalendarLabels } from './calendar';
import { styles } from './calendar-grid.styles';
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
} from './date-utils';

export interface CalendarCell {
  /** The value of `aria-selected` */
  selected: boolean;
  /** The cell has a solid fill, so it does not get the today accent */
  filled: boolean;
  sx?: StyleXStyles;
}

/** The month header, the day grid, and the keyboard navigation of Calendar and DateRangeCalendar. */
export interface CalendarGridProps {
  rootRef: Ref<HTMLDivElement>;
  sx?: StyleXStyles;
  label: string;
  /** The day that sets the first month and the first focusable day */
  anchor: Date | null;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  weekStartsOn?: 0 | 1;
  labels?: CalendarLabels;
  icons?: CalendarIcons;
  /** Called for an enabled day only */
  onPick: (date: Date) => void;
  getCell: (date: Date) => CalendarCell;
  /**
   * DateRangeCalendar. Its month buttons stay enabled at the bounds, its view
   * does not follow the value, and a focused day becomes the focusable day.
   */
  range?: boolean;
  onHover?: (date: Date | null) => void;
}

export function CalendarGrid({
  rootRef,
  sx,
  label,
  anchor,
  minDate,
  maxDate,
  isDateDisabled,
  weekStartsOn = 0,
  labels,
  icons,
  onPick,
  getCell,
  range = false,
  onHover,
}: CalendarGridProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const isDisabled = (date: Date): boolean =>
    (!!minDate && isBefore(date, minDate)) ||
    (!!maxDate && isAfter(date, maxDate)) ||
    !!isDateDisabled?.(date);

  const [focusedDate, setFocusedDate] = useState<Date>(() =>
    findEnabledDate(anchor ?? today, isDisabled),
  );
  const [viewMonth, setViewMonth] = useState<Date>(() => startOfMonth(anchor ?? focusedDate));
  const shouldFocusRef = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!shouldFocusRef.current) return;
    shouldFocusRef.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  }, [focusedDate]);

  // Calendar follows a value that jumps to another month. Only react to the
  // anchor: a re-run on viewMonth would snap the view back after each month change.
  const prevAnchorRef = useRef(anchor);
  useEffect(() => {
    if (!range && anchor && prevAnchorRef.current !== anchor && !isSameMonth(anchor, viewMonth)) {
      setViewMonth(startOfMonth(anchor));
      setFocusedDate(anchor);
    }
    prevAnchorRef.current = anchor;
  }, [range, anchor, viewMonth]);

  const pick = (date: Date) => {
    if (!isDisabled(date)) onPick(date);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: Date;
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
  };

  const changeMonth = (delta: number) => {
    const month = addMonths(viewMonth, delta);
    setViewMonth(month);
    setFocusedDate(findEnabledDate(clampToMonth(focusedDate, month), isDisabled, month));
  };

  const weekdayLabels = useMemo(() => getWeekdayLabels(weekStartsOn), [weekStartsOn]);
  const cells = useMemo(() => buildMonthGrid(viewMonth, weekStartsOn), [viewMonth, weekStartsOn]);

  const navButton = (delta: -1 | 1, name: string, icon: ReactNode, disabled: boolean) => (
    <button
      type="button"
      aria-label={name}
      disabled={!range && disabled}
      onClick={() => changeMonth(delta)}
      {...stylex.props(styles.navButton, !range && styles.fade)}
    >
      <span {...stylex.props(styles.navIcon, range && styles.navIconRange)}>{icon}</span>
    </button>
  );
  const row = stylex.props(styles.row, range && styles.rowRange);

  return (
    <div ref={rootRef} {...stylex.props(styles.root, sx)}>
      <div {...stylex.props(styles.header)}>
        {navButton(
          -1,
          labels?.previousMonth ?? 'Previous month',
          icons?.previous ?? <ChevronLeftIcon size={14} />,
          minDate !== undefined && isBefore(addMonths(viewMonth, -1), startOfMonth(minDate)),
        )}

        <div aria-live="polite" aria-atomic="true" {...stylex.props(styles.title)}>
          {formatMonthYear(viewMonth)}
        </div>

        {navButton(
          1,
          labels?.nextMonth ?? 'Next month',
          icons?.next ?? <ChevronRightIcon size={14} />,
          maxDate !== undefined && isAfter(addMonths(viewMonth, 1), startOfMonth(maxDate)),
        )}
      </div>

      <div
        ref={gridRef}
        role="grid"
        aria-label={label}
        onKeyDown={handleKeyDown}
        {...stylex.props(styles.grid)}
      >
        <div role="row" {...row}>
          {weekdayLabels.map((weekday) => (
            <div
              key={weekday}
              role="columnheader"
              aria-label={weekday}
              {...stylex.props(styles.weekday)}
            >
              {weekday.slice(0, 2)}
            </div>
          ))}
        </div>

        {Array.from({ length: Math.ceil(cells.length / 7) }, (_, w) => (
          <div role="row" key={w} {...row}>
            {cells.slice(w * 7, w * 7 + 7).map((date) => {
              const isToday = isSameDay(date, today);
              const disabled = isDisabled(date);
              const cell = getCell(date);

              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  role="gridcell"
                  tabIndex={isSameDay(date, focusedDate) ? 0 : -1}
                  aria-label={formatLongDate(date)}
                  aria-selected={cell.selected}
                  aria-current={isToday ? 'date' : undefined}
                  // No native `disabled`: a disabled button cannot take focus, and arrow
                  // keys can land on a disabled day. `pick` rejects disabled dates.
                  aria-disabled={disabled || undefined}
                  onClick={() => pick(date)}
                  onMouseEnter={onHover && (() => onHover(date))}
                  onMouseLeave={onHover && (() => onHover(null))}
                  onFocus={range ? () => setFocusedDate(date) : undefined}
                  {...stylex.props(
                    styles.cell,
                    range ? styles.cellRange : styles.fade,
                    !isSameMonth(date, viewMonth) && styles.cellOutside,
                    isToday && !cell.filled && styles.cellToday,
                    cell.sx,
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
}
