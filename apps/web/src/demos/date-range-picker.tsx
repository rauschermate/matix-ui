'use client';

import { DateRangePicker } from '@matix/components/date-range-picker';

export function DateRangePickerDefault() {
  return (
    <div style={{ width: 300 }}>
      <DateRangePicker aria-label="Trip dates" />
    </div>
  );
}
export const DateRangePickerDefaultCode = `import { DateRangePicker } from '@matix/components/date-range-picker';

<DateRangePicker aria-label="Trip dates" />`;

export function DateRangePickerBounded() {
  const today = new Date();
  const minDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const maxDate = new Date(today.getFullYear(), today.getMonth() + 2, today.getDate());
  return (
    <div style={{ width: 300 }}>
      <DateRangePicker minDate={minDate} maxDate={maxDate} placeholder="Next two months" />
    </div>
  );
}
export const DateRangePickerBoundedCode = `<DateRangePicker minDate={minDate} maxDate={maxDate} />`;
