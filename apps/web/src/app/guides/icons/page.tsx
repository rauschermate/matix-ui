import Link from 'next/link';
import { Check, ChevronsUpDown, CircleCheckBig, MoveLeft, MoveRight, X } from 'lucide-react';
import { CodeBlock } from '@/components/code-block';
import { AlertBanner } from '@matix/components/alert-banner';
import { Checkbox } from '@matix/components/checkbox';
import { Pagination } from '@matix/components/pagination';
import { Select } from '@matix/components/select';
import { Separator } from '@matix/components/separator';
import { Table } from '@matix/components/table';
import * as stylex from '@stylexjs/stylex';
import { styles } from './page.styles';

export const metadata = {
  title: 'Icons — matix/ui',
  description:
    'Use Lucide, Heroicons, Phosphor, or your own SVG icons with matix/ui, and replace the built-in icons.',
};

const contentExample = `import { Trash2 } from 'lucide-react';
import { Button } from '@matix/components/button';
import { IconButton } from '@matix/components/icon-button';

<Button variant="destructive">
  <Trash2 size="1em" />
  Delete
</Button>

<IconButton aria-label="Delete">
  <Trash2 size="1em" />
</IconButton>`;

const librariesExample = `// Lucide and Phosphor take a size prop.
<ChevronDown size="1em" />
<CaretDown size="1em" />

// Heroicons take width and height.
<ChevronDownIcon width="1em" height="1em" />

// Your own SVG: use 1em, and currentColor for the stroke or the fill.
<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor">
  <path d="m6 9 6 6 6-6" />
</svg>`;

const slotExample = `import { ChevronsUpDown, Check } from 'lucide-react';
import { Select } from '@matix/components/select';

<Select
  options={options}
  icons={{
    trigger: <ChevronsUpDown size="1em" />,
    selected: <Check size="1em" />,
  }}
/>`;

const wrapperExample = `// components/select.tsx
import { ChevronDownIcon, CheckIcon } from '@heroicons/react/16/solid';
import { Select as MatixSelect } from '@matix/components/select';
import type { ComponentProps } from 'react';

const icons = {
  trigger: <ChevronDownIcon width="1em" height="1em" />,
  selected: <CheckIcon width="1em" height="1em" />,
};

export function Select(props: ComponentProps<typeof MatixSelect>) {
  return <MatixSelect icons={icons} {...props} />;
}`;

const childrenExample = `<Dialog.Close>
  <XMarkIcon width={14} height={14} />
</Dialog.Close>`;

const strokeExample = `:root {
  /* 1.5 matches Heroicons. 2 matches Lucide. The default is 1.75. */
  --mtx-icon-stroke-width: 1.5;
}`;

const ic = (text: string) => <code className="md-inline-code">{text}</code>;

const slots: [string, string, string][] = [
  ['Accordion.Trigger', 'indicator', '16'],
  ['AlertBanner', 'info, warning, error, success', '16'],
  ['Calendar', 'previous, next', '14'],
  ['Checkbox', 'checked, indeterminate', '10'],
  ['Combobox', 'trigger, selected', '16, 14'],
  ['DataTable', 'sortAscending, sortDescending, unsorted', '14'],
  ['DatePicker, DateRangePicker', 'trigger, previous, next', '14'],
  ['NavigationMenu.Trigger', 'indicator', '12'],
  ['NumberField', 'decrement, increment', '14'],
  ['Pagination.Previous', 'previous', '14'],
  ['Pagination.Next', 'next', '14'],
  ['Select', 'trigger, selected', '16, 14'],
  ['SelectItem', 'selected', '14'],
  ['ToastProvider', 'info, success, warning, error, loading, close', '16, close 14'],
];

const demoOptions = [
  { value: 'lucide', label: 'Lucide' },
  { value: 'heroicons', label: 'Heroicons' },
  { value: 'phosphor', label: 'Phosphor' },
];

export default function IconsGuidePage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Icons</h1>
        <p className="docs-description">
          Use Lucide, Heroicons, Phosphor, or your own SVG icons, and replace the icons that matix
          renders.
        </p>
      </header>

      <div className="md-content">
        <p className="md-p">
          matix/ui has no icon package. You bring an icon library, and matix works with each library
          that renders an SVG. There are two cases: the icons that you put in a component, and the
          small set of icons that matix renders itself.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Icons that you put in a component</h2>
        <p className="md-p">
          Pass the icon as a child, or to a prop such as the {ic('icon')} prop of Badge. Set the
          size to {ic('1em')}, so the icon follows the font size of the component.
        </p>
        <CodeBlock lang="tsx">{contentExample}</CodeBlock>
        <p className="md-p">Each library has its own way to set the size:</p>
        <CodeBlock lang="tsx">{librariesExample}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Icons that matix renders</h2>
        <p className="md-p">
          Some components render an icon of their own: the chevron of a Select, the check of a
          Checkbox, the status icon of a toast. These built-in icons use the Lucide style. If your
          app uses a different library, replace them with the {ic('icons')} prop.
        </p>
        <CodeBlock lang="tsx">{slotExample}</CodeBlock>
        <ul className="md-ul">
          <li className="md-li">
            Each key takes an element, not a component. An element can pass from a Server Component
            to a client component.
          </li>
          <li className="md-li">
            Set the size to {ic('1em')}. The component sets the font size of each slot, so the icon
            gets the same size as the built-in icon.
          </li>
          <li className="md-li">
            A key that you leave out keeps its built-in icon. The component keeps the color, the
            open rotation, and the right-to-left flip of the slot.
          </li>
        </ul>

        <h3 className="md-h3">Example</h3>
        <p className="md-p">These components use Lucide icons that differ from the built-in set.</p>
        <div {...stylex.props(styles.demo)}>
          <Select
            aria-label="Icon library"
            defaultValue="lucide"
            options={demoOptions}
            position="below"
            icons={{ trigger: <ChevronsUpDown size="1em" />, selected: <Check size="1em" /> }}
          />
          <Checkbox
            label="Replace the built-in icons"
            defaultChecked
            icons={{ checked: <X size="1em" /> }}
          />
          <AlertBanner
            variant="success"
            title="The icons match your library"
            icons={{ success: <CircleCheckBig size="1em" /> }}
          />
          <Pagination>
            <Pagination.List>
              <Pagination.Item>
                <Pagination.Previous href="#" icons={{ previous: <MoveLeft size="1em" /> }} />
              </Pagination.Item>
              <Pagination.Item>
                <Pagination.Next href="#" icons={{ next: <MoveRight size="1em" /> }} />
              </Pagination.Item>
            </Pagination.List>
          </Pagination>
        </div>

        <h3 className="md-h3">Slots</h3>
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.Header>Component</Table.Header>
              <Table.Header>Keys of {ic('icons')}</Table.Header>
              <Table.Header>Size in px</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {slots.map(([component, keys, size]) => (
              <Table.Row key={component}>
                <Table.Cell>{ic(component)}</Table.Cell>
                <Table.Cell>{keys}</Table.Cell>
                <Table.Cell>{size}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>

        <h3 className="md-h3">Parts that are only an icon</h3>
        <p className="md-p">
          A part that renders only an icon takes the new icon as its child. These parts are{' '}
          {ic('Dialog.Close')}, {ic('Drawer.Close')}, {ic('Popover.Close')}, the Menu item
          indicators, and {ic('Breadcrumb.Separator')}. These parts do not set a font size for the
          icon, so give the icon a size in pixels. The built-in icons of these parts are 14 px.
        </p>
        <CodeBlock lang="tsx">{childrenExample}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Set the icons one time</h2>
        <p className="md-p">
          matix has no global icon setting, because a global setting needs React context in each
          component. Wrap the component one time in your app, and import the wrapper.
        </p>
        <CodeBlock lang="tsx">{wrapperExample}</CodeBlock>
        <p className="md-p">
          For toasts, pass {ic('icons')} to {ic('ToastProvider')}. It applies to each toast.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Match the stroke weight</h2>
        <p className="md-p">
          If you keep the built-in icons, you can change their stroke weight to match your library.
          Set {ic('--mtx-icon-stroke-width')} in your CSS, or use the Icon Stroke control on the{' '}
          <Link href="/customize">Customize</Link> page. The variable changes only the built-in
          icons.
        </p>
        <CodeBlock lang="css">{strokeExample}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Accessibility</h2>
        <ul className="md-ul">
          <li className="md-li">
            Each slot is decorative. The component gives the control its name, for example through{' '}
            {ic('labels')}, so the icon needs no text.
          </li>
          <li className="md-li">
            Set {ic('aria-hidden')} on your own SVG. Lucide, Heroicons, and Phosphor set it for you.
          </li>
          <li className="md-li">
            An {ic('IconButton')} has only an icon, so it must have an {ic('aria-label')}.
          </li>
        </ul>
      </div>
    </article>
  );
}
