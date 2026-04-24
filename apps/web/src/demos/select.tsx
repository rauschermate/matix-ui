'use client';

import { Select, SelectItem, SelectGroup, SelectSeparator } from '@matix/components/select';

export function SelectDefault() {
  return (
    <div style={{ width: 220 }}>
      <Select placeholder="Select a fruit...">
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="cherry">Cherry</SelectItem>
        <SelectItem value="grape">Grape</SelectItem>
        <SelectItem value="orange">Orange</SelectItem>
      </Select>
    </div>
  );
}
export const SelectDefaultCode = `import { Select, SelectItem } from '@matix/components/select';

<Select placeholder="Select a fruit...">
  <SelectItem value="apple">Apple</SelectItem>
  <SelectItem value="banana">Banana</SelectItem>
  <SelectItem value="cherry">Cherry</SelectItem>
  <SelectItem value="grape">Grape</SelectItem>
  <SelectItem value="orange">Orange</SelectItem>
</Select>`;

export function SelectGrouped() {
  return (
    <div style={{ width: 220 }}>
      <Select placeholder="Select a framework...">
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
export const SelectGroupedCode = `<Select placeholder="Select a framework...">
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
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <div style={{ width: 220 }}>
        <Select placeholder="Align item (default)" position="align-item">
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </Select>
      </div>
      <div style={{ width: 220 }}>
        <Select placeholder="Below trigger" position="below">
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </Select>
      </div>
    </div>
  );
}
export const SelectPositionCode = `<Select position="align-item">…</Select>
<Select position="below">…</Select>`;
