'use client';

import { useState } from 'react';
import { DatePicker } from '@matixui/components/date-picker';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function DatePickerDefault() {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <div {...stylex.props(layout.w240)}>
      <DatePicker aria-label="Date" value={date} onValueChange={setDate} />
    </div>
  );
}

export const DatePickerDefaultCode = `import { useState } from 'react';
import { DatePicker } from '@matixui/components/date-picker';

export function DatePickerDemo() {
  const [date, setDate] = useState<Date | null>(null);
  return <DatePicker aria-label="Date" value={date} onValueChange={setDate} />;
}`;

export function DatePickerBounded() {
  const [date, setDate] = useState<Date | null>(null);
  const today = new Date();
  const min = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const max = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14);
  return (
    <div {...stylex.props(layout.w240)}>
      <DatePicker
        aria-label="Delivery date"
        value={date}
        onValueChange={setDate}
        minDate={min}
        maxDate={max}
        placeholder="Next 14 days"
      />
    </div>
  );
}

export const DatePickerBoundedCode = `<DatePicker
  aria-label="Delivery date"
  minDate={new Date()}
  maxDate={in14Days}
  placeholder="Next 14 days"
/>`;

export function DatePickerDisabled() {
  return (
    <div {...stylex.props(layout.w240)}>
      <DatePicker disabled aria-label="Date" placeholder="Unavailable" />
    </div>
  );
}

export const DatePickerDisabledCode = `<DatePicker disabled aria-label="Date" placeholder="Unavailable" />`;
