export const SelectDefaultCode = `import { Select, SelectItem } from '@matixui/components/select';

<Select aria-label="Fruit" placeholder="Select a fruit...">
  <SelectItem value="apple">Apple</SelectItem>
  <SelectItem value="banana">Banana</SelectItem>
  <SelectItem value="cherry">Cherry</SelectItem>
  <SelectItem value="grape">Grape</SelectItem>
  <SelectItem value="orange">Orange</SelectItem>
</Select>`;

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

export const SelectPositionCode = `<Select aria-label="Align item" position="align-item">…</Select>
<Select aria-label="Below trigger" position="below">…</Select>`;

export const SelectSizesCode = `<Input size="md" placeholder="Input md" aria-label="Input md" />
<Select size="md" options={options} aria-label="Range" />
<DatePicker size="md" aria-label="Date" />
<Button size="md">Apply</Button>
<Button size="md" variant="outline">Reset</Button>`;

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
