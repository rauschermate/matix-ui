'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { ChevronLeftIcon, ChevronRightIcon } from '../_icons/icons';
import { isRtl } from '../_utils/is-rtl';
import { styles } from './calendar.styles';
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

// ── Types ──────────────────────────────────────────────────────────

export interface CalendarLabels {
  /** Default "Previous month" */
  previousMonth?: string;
  /** Default "Next month" */
  nextMonth?: string;
}

export interface CalendarIcons {
  previous?: ReactNode;
  next?: ReactNode;
}

export interface CalendarProps {
  /** Selected date. Pass null (or omit) to select nothing. */
  value?: Date | null;
  /** Uncontrolled initial value */
  defaultValue?: Date | null;
  /** Called when the user picks a new date */
  onValueChange?: (date: Date | null) => void;
  /** Earliest selectable date (inclusive) */
  minDate?: Date;
  /** Latest selectable date (inclusive) */
  maxDate?: Date;
  /** Return true to disable a specific date */
  isDateDisabled?: (date: Date) => boolean;
  /** 0 = Sunday (default), 1 = Monday */
  weekStartsOn?: 0 | 1;
  /** StyleX override */
  sx?: StyleXStyles;
  /** Optional aria-label for the grid */
  'aria-label'?: string;
  /** Screen-reader text, for translation */
  labels?: CalendarLabels;
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: CalendarIcons;
}

// ── Component ──────────────────────────────────────────────────────

export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  {
    value,
    defaultValue = null,
    onValueChange,
    minDate,
    maxDate,
    isDateDisabled,
    weekStartsOn = 0,
    sx: overrideSx,
    'aria-label': ariaLabel = 'Calendar',
    labels,
    icons,
  },
  ref,
) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<Date | null>(defaultValue);
  const selected = isControlled ? (value ?? null) : internalValue;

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

  // Focused cell — the one users are navigating with the keyboard.
  const [focusedDate, setFocusedDate] = useState<Date>(() =>
    findEnabledDate(selected ?? today, isDisabled),
  );
  const [viewMonth, setViewMonth] = useState<Date>(() => startOfMonth(selected ?? focusedDate));
  const shouldFocusRef = useRef(false);

  // Keep view in sync when the selected value jumps to a different month.
  // Only react to `selected` changing — re-running on viewMonth changes would
  // snap the view back and make month navigation impossible.
  const prevSelectedRef = useRef(selected);
  useEffect(() => {
    if (selected && prevSelectedRef.current !== selected && !isSameMonth(selected, viewMonth)) {
      setViewMonth(startOfMonth(selected));
      setFocusedDate(selected);
    }
    prevSelectedRef.current = selected;
  }, [selected, viewMonth]);

  const commit = useCallback(
    (date: Date) => {
      if (isDisabled(date)) return;
      if (!isControlled) setInternalValue(date);
      onValueChange?.(date);
    },
    [isControlled, onValueChange, isDisabled],
  );

  const moveFocus = useCallback(
    (nextDate: Date) => {
      shouldFocusRef.current = true;
      setFocusedDate(nextDate);
      if (!isSameMonth(nextDate, viewMonth)) {
        setViewMonth(startOfMonth(nextDate));
      }
    },
    [viewMonth],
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
          commit(focusedDate);
          return;
        default:
          return;
      }
      event.preventDefault();
      moveFocus(next);
    },
    [focusedDate, commit, moveFocus, weekStartsOn],
  );

  const changeMonth = (delta: number) => {
    const month = addMonths(viewMonth, delta);
    setViewMonth(month);
    setFocusedDate(findEnabledDate(clampToMonth(focusedDate, month), isDisabled, month));
  };

  const wso = weekStartsOn as 0 | 1;
  const weekdayLabels = useMemo(() => getWeekdayLabels(wso), [wso]);
  const cells = useMemo(() => buildMonthGrid(viewMonth, wso), [viewMonth, wso]);

  return (
    <div ref={ref} {...stylex.props(styles.root, overrideSx)}>
      <Header
        viewMonth={viewMonth}
        onPrev={() => changeMonth(-1)}
        onNext={() => changeMonth(1)}
        minDate={minDate}
        maxDate={maxDate}
        labels={labels}
        icons={icons}
      />

      <div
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
              const isSelected = selected != null && isSameDay(date, selected);
              const disabled = isDisabled(date);
              const focused = isSameDay(date, focusedDate);

              return (
                <DayCell
                  key={date.toISOString()}
                  date={date}
                  outside={outside}
                  isToday={isToday}
                  isSelected={isSelected}
                  disabled={disabled}
                  focused={focused}
                  shouldFocusRef={shouldFocusRef}
                  onSelect={commit}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
});

// ── Internal parts ─────────────────────────────────────────────────

function Header({
  viewMonth,
  onPrev,
  onNext,
  minDate,
  maxDate,
  labels,
  icons,
}: {
  viewMonth: Date;
  onPrev: () => void;
  onNext: () => void;
  minDate?: Date;
  maxDate?: Date;
  labels?: CalendarLabels;
  icons?: CalendarIcons;
}) {
  const prevDisabled =
    minDate !== undefined && isBefore(addMonths(viewMonth, -1), startOfMonth(minDate));
  const nextDisabled =
    maxDate !== undefined && isAfter(addMonths(viewMonth, 1), startOfMonth(maxDate));

  return (
    <div {...stylex.props(styles.header)}>
      <button
        type="button"
        aria-label={labels?.previousMonth ?? 'Previous month'}
        disabled={prevDisabled}
        onClick={onPrev}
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
        disabled={nextDisabled}
        onClick={onNext}
        {...stylex.props(styles.navButton)}
      >
        <span {...stylex.props(styles.navIcon)}>
          {icons?.next ?? <ChevronRightIcon size={14} />}
        </span>
      </button>
    </div>
  );
}

// Extracted so the focus effect only re-runs for the one focused cell.
function DayCell({
  date,
  outside,
  isToday,
  isSelected,
  disabled,
  focused,
  shouldFocusRef,
  onSelect,
}: {
  date: Date;
  outside: boolean;
  isToday: boolean;
  isSelected: boolean;
  disabled: boolean;
  focused: boolean;
  shouldFocusRef: React.MutableRefObject<boolean>;
  onSelect: (d: Date) => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focused && shouldFocusRef.current) {
      btnRef.current?.focus();
      shouldFocusRef.current = false;
    }
  }, [focused, shouldFocusRef]);

  return (
    <button
      ref={btnRef}
      type="button"
      role="gridcell"
      tabIndex={focused ? 0 : -1}
      aria-selected={isSelected}
      aria-current={isToday ? 'date' : undefined}
      // No native `disabled`: a disabled button cannot take focus, and arrow
      // keys can land on a disabled day. `commit` rejects disabled dates.
      aria-disabled={disabled || undefined}
      aria-label={formatLongDate(date)}
      onClick={() => onSelect(date)}
      {...stylex.props(
        styles.cell,
        outside && styles.cellOutside,
        isToday && !isSelected && styles.cellToday,
        isSelected && styles.cellSelected,
        disabled && styles.cellDisabled,
      )}
    >
      {date.getDate()}
    </button>
  );
}
