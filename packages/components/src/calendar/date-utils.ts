// Pure Date math — no external dep. Every helper normalizes to midnight local
// time so comparisons don't pick up time-of-day drift.

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function addMonths(d: Date, n: number): Date {
  const lastDay = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), lastDay));
}

export function clampToMonth(d: Date, month: Date): Date {
  const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return new Date(month.getFullYear(), month.getMonth(), Math.min(d.getDate(), lastDay));
}

// Nearest enabled date at or after `from`, then before it. When `month` is
// given, the search stays inside that month. Falls back to `from`.
export function findEnabledDate(from: Date, isDisabled: (d: Date) => boolean, month?: Date): Date {
  for (const step of [1, -1]) {
    for (let i = 0; i < 366; i++) {
      const d = addDays(from, i * step);
      if (month && !isSameMonth(d, month)) break;
      if (!isDisabled(d)) return d;
    }
  }
  return from;
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function isBefore(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

export function isAfter(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() > startOfDay(b).getTime();
}

// Returns a 42-cell (6 × 7) array covering the month + leading/trailing padding.
// weekStartsOn: 0 = Sunday, 1 = Monday.
export function buildMonthGrid(viewMonth: Date, weekStartsOn: 0 | 1): Date[] {
  const firstOfMonth = startOfMonth(viewMonth);
  const dayOfWeek = firstOfMonth.getDay(); // 0..6
  const offset = (dayOfWeek - weekStartsOn + 7) % 7;
  const gridStart = addDays(firstOfMonth, -offset);

  const cells: Date[] = new Array(42);
  for (let i = 0; i < 42; i++) cells[i] = addDays(gridStart, i);
  return cells;
}

const LONG_MONTH = new Intl.DateTimeFormat(undefined, {
  month: 'long',
  year: 'numeric',
});

export function formatMonthYear(d: Date): string {
  return LONG_MONTH.format(d);
}

const LONG_DATE = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

export function formatLongDate(d: Date): string {
  return LONG_DATE.format(d);
}

const SHORT_DATE = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export function formatShortDate(d: Date): string {
  return SHORT_DATE.format(d);
}

// Weekday labels for the header row, rotated to match weekStartsOn.
export function getWeekdayLabels(weekStartsOn: 0 | 1): string[] {
  const fmt = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
  const labels: string[] = [];
  // Pick any known Sunday as the anchor — 2024-01-07.
  const anchor = new Date(2024, 0, 7);
  for (let i = 0; i < 7; i++) {
    labels.push(fmt.format(addDays(anchor, (i + weekStartsOn) % 7)));
  }
  return labels;
}

/** The picker popups open on the focusable day, as the APG date picker dialog does. */
export function activeDayCell(root: HTMLElement | null): HTMLElement | true {
  return root?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]') ?? true;
}
