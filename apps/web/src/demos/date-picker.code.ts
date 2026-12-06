export const DatePickerDefaultCode = `import { useState } from 'react';
import { DatePicker } from '@matixui/components/date-picker';

export function DatePickerDemo() {
  const [date, setDate] = useState<Date | null>(null);
  return <DatePicker aria-label="Date" value={date} onValueChange={setDate} />;
}`;

export const DatePickerBoundedCode = `<DatePicker
  aria-label="Delivery date"
  minDate={new Date()}
  maxDate={in14Days}
  placeholder="Next 14 days"
/>`;

export const DatePickerDisabledCode = `<DatePicker disabled aria-label="Date" placeholder="Unavailable" />`;
