'use client';

import { forwardRef, useState, type ReactNode } from 'react';
import type { StyleXStyles } from '@stylexjs/stylex';
import { CalendarGrid } from './calendar-grid';
import { styles } from './calendar.styles';
import { isSameDay } from './date-utils';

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
    sx: overrideSx,
    'aria-label': ariaLabel = 'Calendar',
    ...gridProps
  },
  ref,
) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<Date | null>(defaultValue);
  const selected = isControlled ? (value ?? null) : internalValue;

  return (
    <CalendarGrid
      {...gridProps}
      rootRef={ref}
      rootSx={[styles.root, styles.framed, overrideSx]}
      label={ariaLabel}
      anchor={selected}
      onPick={(date) => {
        if (!isControlled) setInternalValue(date);
        onValueChange?.(date);
      }}
      getCell={(date) => {
        const isSelected = selected != null && isSameDay(date, selected);
        return { selected: isSelected, filled: isSelected, sx: isSelected && styles.cellSelected };
      }}
    />
  );
});
