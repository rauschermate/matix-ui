'use client';

import * as stylex from '@stylexjs/stylex';
import { Button } from '@matixui/components/button';
import { DatePicker } from '@matixui/components/date-picker';
import { Input } from '@matixui/components/input';
import { Select, SelectItem, SelectGroup, SelectSeparator } from '@matixui/components/select';
import { toolbar } from './select.styles';
import { layout } from './layout.styles';

export function SelectDefault() {
  return (
    <div {...stylex.props(layout.w220)}>
      <Select aria-label="Fruit" placeholder="Select a fruit...">
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="cherry">Cherry</SelectItem>
        <SelectItem value="grape">Grape</SelectItem>
        <SelectItem value="orange">Orange</SelectItem>
      </Select>
    </div>
  );
}
export const SelectDefaultCode = `import { Select, SelectItem } from '@matixui/components/select';

<Select aria-label="Fruit" placeholder="Select a fruit...">
  <SelectItem value="apple">Apple</SelectItem>
  <SelectItem value="banana">Banana</SelectItem>
  <SelectItem value="cherry">Cherry</SelectItem>
  <SelectItem value="grape">Grape</SelectItem>
  <SelectItem value="orange">Orange</SelectItem>
</Select>`;

export function SelectGrouped() {
  return (
    <div {...stylex.props(layout.w220)}>
      <Select aria-label="Framework" placeholder="Select a framework...">
        <SelectGroup label="Frontend">
          <SelectItem value="react">React</SelectItem>
          <SelectItem value="vue">Vue</SelectItem>
          <SelectItem value="svelte">Svelte</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup label="Backend">
          <SelectItem value="express">Express</SelectItem>
          <SelectItem value="fastify">Fastify</SelectItem>
          <SelectItem value="hono">Hono</SelectItem>
        </SelectGroup>
      </Select>
    </div>
  );
}
export const SelectGroupedCode = `<Select aria-label="Framework" placeholder="Select a framework...">
  <SelectGroup label="Frontend">
    <SelectItem value="react">React</SelectItem>
    <SelectItem value="vue">Vue</SelectItem>
    <SelectItem value="svelte">Svelte</SelectItem>
  </SelectGroup>
  <SelectSeparator />
  <SelectGroup label="Backend">
    <SelectItem value="express">Express</SelectItem>
    <SelectItem value="fastify">Fastify</SelectItem>
  </SelectGroup>
</Select>`;

export function SelectPosition() {
  return (
    <div {...stylex.props(layout.flex, layout.gap4, layout.wrap)}>
      <div {...stylex.props(layout.w220)}>
        <Select aria-label="Align item" placeholder="Align item (default)" position="align-item">
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </Select>
      </div>
      <div {...stylex.props(layout.w220)}>
        <Select aria-label="Below trigger" placeholder="Below trigger" position="below">
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </Select>
      </div>
    </div>
  );
}
export const SelectPositionCode = `<Select aria-label="Align item" position="align-item">…</Select>
<Select aria-label="Below trigger" position="below">…</Select>`;

const sizeOptions = [
  { value: 'day', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
];

export function SelectSizes() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap3, layout.wFull, layout.maxW680)}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} {...stylex.props(layout.flex, layout.items_center, layout.gap2)}>
          <Input size={size} placeholder={`Input ${size}`} aria-label={`Input ${size}`} />
          <Select
            size={size}
            options={sizeOptions}
            defaultValue="week"
            aria-label={`Select ${size}`}
          />
          <DatePicker size={size} aria-label={`Date ${size}`} />
          <Button size={size}>Apply</Button>
          <Button size={size} variant="outline">
            Reset
          </Button>
        </div>
      ))}
    </div>
  );
}
export const SelectSizesCode = `<Input size="md" placeholder="Input md" aria-label="Input md" />
<Select size="md" options={options} aria-label="Range" />
<DatePicker size="md" aria-label="Date" />
<Button size="md">Apply</Button>
<Button size="md" variant="outline">Reset</Button>`;

export function SelectWidth() {
  return (
    <div {...stylex.props(toolbar.row)}>
      <Select
        size="sm"
        options={[
          { value: 'all', label: 'All statuses' },
          { value: 'paid', label: 'Paid' },
          { value: 'pending', label: 'Pending' },
        ]}
        defaultValue="all"
        aria-label="Status"
        sx={toolbar.status}
      />
      <Button size="sm" variant="outline">
        Export
      </Button>
      <Button size="sm">New order</Button>
    </div>
  );
}
export const SelectWidthCode = `import * as stylex from '@stylexjs/stylex';

const toolbar = stylex.create({
  row: { display: 'flex', alignItems: 'center', gap: 8 },
  status: { width: 160 },
});

<div {...stylex.props(toolbar.row)}>
  <Select size="sm" options={statuses} aria-label="Status" sx={toolbar.status} />
  <Button size="sm" variant="outline">Export</Button>
  <Button size="sm">New order</Button>
</div>`;
