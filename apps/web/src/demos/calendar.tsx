'use client';

import { useState } from 'react';
import { Calendar } from '@matixui/components/calendar';

export function CalendarDefault() {
  const [date, setDate] = useState<Date | null>(null);
  return <Calendar value={date} onValueChange={setDate} />;
}

export const CalendarDefaultCode = `import { useState } from 'react';
import { Calendar } from '@matixui/components/calendar';

export function CalendarDemo() {
  const [date, setDate] = useState<Date | null>(null);
  return <Calendar value={date} onValueChange={setDate} />;
}`;

export function CalendarBounded() {
  const today = new Date();
  const min = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const max = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);
  const [date, setDate] = useState<Date | null>(null);
  return (
    <Calendar
      value={date}
      onValueChange={setDate}
      minDate={min}
      maxDate={max}
      isDateDisabled={(d: Date) => d.getDay() === 0 || d.getDay() === 6}
    />
  );
}

export const CalendarBoundedCode = `<Calendar
  minDate={new Date()}
  maxDate={in30Days}
  isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6}
/>`;

export function CalendarMondayStart() {
  const [date, setDate] = useState<Date | null>(null);
  return <Calendar value={date} onValueChange={setDate} weekStartsOn={1} />;
}

export const CalendarMondayStartCode = `<Calendar weekStartsOn={1} />`;
