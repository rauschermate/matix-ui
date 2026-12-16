import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { Confirmation } from './confirmation';
import { Trace } from './trace';
import { Button } from './button';
import { IconButton } from './icon-button';
import { Toggle } from './toggle';
import { Input } from './input';
import { DatePicker } from './date-picker';
import { DateRangePicker } from './date-range-picker';
import { Pagination } from './pagination';
import { Select } from './select';
import { rulesFor, stylexRules } from './test-stylex';

const TOKENS = {
  sm: [fontSize.sm, spacing['1.5']],
  md: [fontSize.base, spacing['2']],
  lg: [fontSize.md, spacing['2.5']],
} as const;

/** Every control of one size: the line box at `line-height: 1`, the padding, and a 1px border. */
function expected(size: keyof typeof TOKENS, border = '2px') {
  const [font, pad] = TOKENS[size];
  return `calc(${String(font)} * ${String(lineHeight.none)} + 2 * ${String(pad)} + ${border})`;
}

function heightOf(element: Element, rules: Map<string, string>) {
  const found = [...rulesFor(element, rules).matchAll(/[{;]height:([^;}]+)/g)].map((m) => m[1]);
  return found.at(-1)?.replace(/,\s*/g, ', ');
}

const styleFile = (name: string) => require.resolve(`./${name}/${name}.styles.ts`);

describe('control height', () => {
  const variants = ['solid', 'outline', 'ghost', 'soft', 'destructive', 'link'] as const;

  for (const size of ['sm', 'md', 'lg'] as const) {
    it(`gives every ${size} Button variant the same height`, async () => {
      const rules = await stylexRules(styleFile('button'));
      for (const variant of variants) {
        const { unmount } = render(
          <Button size={size} variant={variant}>
            Save
          </Button>,
        );
        expect(heightOf(screen.getByRole('button'), rules), variant).toBe(expected(size));
        unmount();
      }
    });

    it(`gives an ${size} IconButton the Button height and width`, async () => {
      const rules = await stylexRules(styleFile('icon-button'));
      render(
        <IconButton size={size} aria-label="Settings">
          <svg />
        </IconButton>,
      );
      const css = rulesFor(screen.getByRole('button'), rules);
      expect(css).toContain(`{width:${expected(size)}}`);
      expect(heightOf(screen.getByRole('button'), rules)).toBe(expected(size));
    });

    it(`gives an ${size} Toggle the Button height`, async () => {
      const rules = await stylexRules(styleFile('toggle'));
      render(
        <Toggle size={size} aria-label="Bold">
          B
        </Toggle>,
      );
      expect(heightOf(screen.getByRole('button'), rules)).toBe(expected(size));
    });

    it(`gives the ${size} DatePicker and DateRangePicker triggers the Button height`, async () => {
      const dateRules = await stylexRules(styleFile('date-picker'));
      const { unmount } = render(<DatePicker size={size} aria-label="Date" />);
      expect(heightOf(screen.getByRole('button', { name: 'Date' }), dateRules)).toBe(
        expected(size),
      );
      unmount();
      const rangeRules = await stylexRules(styleFile('date-range-picker'));
      render(<DateRangePicker size={size} aria-label="Range" />);
      expect(heightOf(screen.getByRole('button', { name: 'Range' }), rangeRules)).toBe(
        expected(size),
      );
    });

    it(`gives an ${size} Input the same height, with the field border hook`, async () => {
      const rules = await stylexRules(styleFile('input'));
      render(<Input size={size} aria-label="Name" />);
      expect(heightOf(screen.getByRole('textbox'), rules)).toBe(
        expected(size, '2 * var(--mtx-field-border-width, 1px)'),
      );
    });

    it(`gives an ${size} Select trigger the Button height`, async () => {
      const rules = await stylexRules(styleFile('select'));
      render(<Select size={size} aria-label="Role" options={[{ value: 'a', label: 'A' }]} />);
      expect(heightOf(screen.getByRole('combobox', { name: 'Role' }), rules)).toBe(expected(size));
    });
  }

  it('gives a DatePicker the md height by default', async () => {
    const rules = await stylexRules(styleFile('date-picker'));
    render(<DatePicker aria-label="Date" />);
    expect(heightOf(screen.getByRole('button', { name: 'Date' }), rules)).toBe(expected('md'));
  });

  it('gives a Pagination link the md height', async () => {
    const rules = await stylexRules(styleFile('pagination'));
    render(
      <Pagination>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Link href="#1">1</Pagination.Link>
          </Pagination.Item>
        </Pagination.List>
      </Pagination>,
    );
    expect(heightOf(screen.getByRole('link', { name: '1' }), rules)).toBe(expected('md'));
  });
});

describe('first-line icon alignment', () => {
  const textLine = `calc(${String(fontSize.sm)} * ${String(lineHeight.normal)})`;

  it('sizes both Trace slots to the label line independently of glyph size', async () => {
    const rules = await stylexRules(styleFile('trace'));
    render(
      <Trace.Collapsible>
        <Trace.Trigger>
          <Trace.Icon data-testid="status" />
          <Trace.Title>Read the report</Trace.Title>
        </Trace.Trigger>
      </Trace.Collapsible>,
    );
    expect(heightOf(screen.getByTestId('status'), rules)).toBe(textLine);
    expect(heightOf(screen.getByRole('button').lastElementChild!, rules)).toBe(textLine);
  });

  it('sizes the Confirmation result icon to the message line', async () => {
    const rules = await stylexRules(styleFile('confirmation'));
    render(
      <Confirmation.Root state="approved">
        <Confirmation.Title>Run it?</Confirmation.Title>
        <Confirmation.Accepted>Approved</Confirmation.Accepted>
      </Confirmation.Root>,
    );
    const icon = screen.getByText('Approved').previousElementSibling!;
    expect(heightOf(icon, rules)).toBe(textLine);
  });
});
