export const SelectDefaultCode = `import { Select } from '@matixui/components/select';

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'grape', label: 'Grape' },
  { value: 'orange', label: 'Orange' },
];

<Select aria-label="Fruit" placeholder="Select a fruit..." options={fruits} />`;

export const SelectGroupedCode = `// The trigger reads the label of the selected item from items.
const frameworks = {
  react: 'React',
  vue: 'Vue',
  svelte: 'Svelte',
  express: 'Express',
  fastify: 'Fastify',
  hono: 'Hono',
};

<Select aria-label="Framework" placeholder="Select a framework..." items={frameworks}>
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
