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
