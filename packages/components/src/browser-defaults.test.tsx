import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vitest';
import { atomicClass, render, resetClass, screen } from './test-utils';
import { Accordion } from './accordion';
import { Badge } from './badge';
import { Calendar } from './calendar';
import { Checkbox } from './checkbox';
import { Combobox } from './combobox';
import { DatePicker } from './date-picker';
import { DateRangePicker } from './date-range-picker';
import { Drawer } from './drawer';
import { Field } from './field';
import { Input } from './input';
import { NumberField } from './number-field';
import { Pagination } from './pagination';
import { RadioGroup } from './radio-group';
import { ScrollArea } from './scroll-area';
import { Slider } from './slider';
import { Switch } from './switch';
import { Table } from './table';

// M-3: apps without a CSS reset must render components the same as the docs
// site, which resets margin, padding, and box-sizing on every element.

const probe = stylex.create({ noBlockPadding: { paddingBlock: 0 } });

function part(container: HTMLElement | Document, debugClass: string): Element {
  const el = container.querySelector(`[class~="${debugClass}"]`);
  if (!el) throw new Error(`No element with class ${debugClass}`);
  return el;
}

describe('browser default spacing', () => {
  it('Field description has no paragraph margin', () => {
    render(
      <Field label="Email" description="Work address">
        <Input />
      </Field>,
    );
    expect(screen.getByText('Work address')).toHaveClass(resetClass.margin);
  });

  it('Calendar navigation buttons have no button padding', () => {
    const { container } = render(<Calendar />);
    const buttons = container.querySelectorAll('[class~="calendar-grid__styles.navButton"]');
    expect(buttons.length).toBeGreaterThan(0);
    for (const button of buttons) expect(button).toHaveClass(resetClass.padding);
  });

  it('DatePicker and DateRangePicker triggers have no block padding', () => {
    render(
      <>
        <DatePicker aria-label="Due date" />
        <DateRangePicker aria-label="Date range" />
      </>,
    );
    const noBlockPadding = atomicClass(probe.noBlockPadding);
    expect(screen.getByRole('button', { name: 'Due date' })).toHaveClass(noBlockPadding);
    expect(screen.getByRole('button', { name: 'Date range' })).toHaveClass(noBlockPadding);
  });

  it('DateRangePicker navigation buttons have no button padding', async () => {
    const { user } = render(<DateRangePicker aria-label="Date range" />);
    await user.click(screen.getByRole('button', { name: 'Date range' }));
    const buttons = document.querySelectorAll('[class~="calendar-grid__styles.navButton"]');
    expect(buttons.length).toBeGreaterThan(0);
    for (const button of buttons) expect(button).toHaveClass(resetClass.padding);
  });

  it('Drawer close button has no button padding', async () => {
    const { user } = render(
      <Drawer.Root>
        <Drawer.Trigger>Open</Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Backdrop />
          <Drawer.Popup>
            <Drawer.Title>Menu</Drawer.Title>
            <Drawer.Close />
          </Drawer.Popup>
        </Drawer.Portal>
      </Drawer.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(part(document, 'close-button__closeButtonStyles.root')).toHaveClass(resetClass.padding);
  });
});

describe('browser default box sizing', () => {
  it('sizes fixed-size controls as border-box', () => {
    const { container } = render(
      <>
        <Checkbox label="Accept" />
        <RadioGroup aria-label="Fruit" options={[{ value: 'apple', label: 'Apple' }]} />
        <Switch label="Notify" />
        <Slider aria-label="Volume" defaultValue={50} />
        <NumberField aria-label="Quantity" />
      </>,
    );
    for (const debugClass of [
      'checkbox__styles.checkbox',
      'radio-group__styles.radio',
      'switch__styles.track',
      'slider__styles.thumb',
      'number-field__styles.group',
      'number-field__styles.input',
    ]) {
      expect(part(container, debugClass), debugClass).toHaveClass(resetClass.borderBox);
    }
  });

  it('sizes Pagination links and ScrollArea parts as border-box', () => {
    const { container } = render(
      <>
        <Pagination>
          <Pagination.List>
            <Pagination.Item>
              <Pagination.Link href="#1">1</Pagination.Link>
            </Pagination.Item>
          </Pagination.List>
        </Pagination>
        <ScrollArea.Root>
          <ScrollArea.Viewport>Content</ScrollArea.Viewport>
          <ScrollArea.Scrollbar orientation="vertical" keepMounted>
            <ScrollArea.Thumb />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>
      </>,
    );
    expect(part(container, 'pagination__styles.link')).toHaveClass(resetClass.borderBox);
    expect(part(container, 'scroll-area__styles.root')).toHaveClass(resetClass.borderBox);
    expect(part(container, 'scroll-area__styles.scrollbar')).toHaveClass(resetClass.borderBox);
  });

  it('sizes the Combobox popup as border-box', async () => {
    const { user } = render(
      <Combobox aria-label="Fruit" options={[{ value: 'apple', label: 'Apple' }]} />,
    );
    await user.click(screen.getByRole('combobox'));
    expect(part(document, 'combobox__styles.popup')).toHaveClass(resetClass.borderBox);
  });

  // Breakathlon 00.1 and 01: a width plus a border or padding overflowed the parent.
  it('sizes the Table scroll box, Badge, and Accordion root as border-box', () => {
    const { container } = render(
      <>
        <Table>
          <Table.Body>
            <Table.Row>
              <Table.Cell>Cell</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
        <Badge>New</Badge>
        <Accordion.Root>
          <Accordion.Item value="a">
            <Accordion.Header>
              <Accordion.Trigger>A</Accordion.Trigger>
            </Accordion.Header>
          </Accordion.Item>
        </Accordion.Root>
      </>,
    );
    for (const debugClass of [
      'table__styles.scroll',
      'badge__styles.base',
      'accordion__styles.root',
    ]) {
      expect(part(container, debugClass), debugClass).toHaveClass(resetClass.borderBox);
    }
  });
});
