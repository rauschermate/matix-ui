'use client';

import { DateRangePicker } from '@matixui/components/date-range-picker';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function DateRangePickerDefault() {
  return (
    <div {...stylex.props(layout.w300)}>
      <DateRangePicker aria-label="Trip dates" />
    </div>
  );
}
export const DateRangePickerDefaultCode = `import { DateRangePicker } from '@matixui/components/date-range-picker';

<DateRangePicker aria-label="Trip dates" />`;

export function DateRangePickerBounded() {
  const today = new Date();
  const minDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const maxDate = new Date(today.getFullYear(), today.getMonth() + 2, today.getDate());
  return (
    <div {...stylex.props(layout.w300)}>
      <DateRangePicker
        aria-label="Trip dates"
        minDate={minDate}
        maxDate={maxDate}
        placeholder="Next two months"
      />
    </div>
  );
}
export const DateRangePickerBoundedCode = `<DateRangePicker aria-label="Trip dates" minDate={minDate} maxDate={maxDate} />`;
