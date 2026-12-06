export const ComboboxDefaultCode = `import { Combobox } from '@matixui/components/combobox';

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  // …
];

<Combobox options={fruits} placeholder="Search fruits…" aria-label="Fruit" />`;

export const ComboboxDisabledCode = `<Combobox options={fruits} placeholder="Disabled" aria-label="Fruit" disabled />`;
