export const CalendarDefaultCode = `import { useState } from 'react';
import { Calendar } from '@matixui/components/calendar';

export function CalendarDemo() {
  const [date, setDate] = useState<Date | null>(null);
  return <Calendar value={date} onValueChange={setDate} />;
}`;

export const CalendarBoundedCode = `<Calendar
  minDate={new Date()}
  maxDate={in30Days}
  isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6}
/>`;

export const CalendarMondayStartCode = `<Calendar weekStartsOn={1} />`;
