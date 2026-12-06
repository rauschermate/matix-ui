'use client';

import { Combobox } from '@matixui/components/combobox';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'blueberry', label: 'Blueberry' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'grape', label: 'Grape' },
  { value: 'mango', label: 'Mango' },
  { value: 'orange', label: 'Orange' },
  { value: 'peach', label: 'Peach' },
  { value: 'pear', label: 'Pear' },
  { value: 'pineapple', label: 'Pineapple' },
  { value: 'strawberry', label: 'Strawberry' },
  { value: 'watermelon', label: 'Watermelon' },
];

export function ComboboxDefault() {
  return (
    <div {...stylex.props(layout.w260)}>
      <Combobox options={fruits} placeholder="Search fruits…" aria-label="Fruit" />
    </div>
  );
}

export function ComboboxDisabled() {
  return (
    <div {...stylex.props(layout.w260)}>
      <Combobox options={fruits} placeholder="Disabled" aria-label="Fruit" disabled />
    </div>
  );
}
