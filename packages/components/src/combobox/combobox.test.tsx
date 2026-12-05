import { render, screen, waitFor } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Combobox } from './combobox';
import { lineHeight } from '@matixui/tokens/typography.stylex';
import { rulesFor, stylexRules } from '../test-stylex';

const options = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'date', label: 'Date' },
];

describe('Combobox', () => {
  it('renders without crashing', () => {
    render(<Combobox options={options} aria-label="Fruit" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('passes axe accessibility audit (closed)', async () => {
    const { container } = render(<Combobox options={options} aria-label="Fruit" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('shows placeholder', () => {
    render(<Combobox options={options} placeholder="Search fruits" aria-label="Fruit" />);
    expect(screen.getByPlaceholderText('Search fruits')).toBeInTheDocument();
  });

  it('opens listbox on focus', async () => {
    const { user } = render(<Combobox options={options} aria-label="Fruit" />);
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });

  it('filters options based on input', async () => {
    const { user } = render(<Combobox options={options} aria-label="Fruit" />);
    await user.type(screen.getByRole('combobox'), 'ban');
    const listbox = await screen.findByRole('listbox');
    expect(listbox).toBeInTheDocument();
    expect(screen.getByText('Banana')).toBeInTheDocument();
    expect(screen.queryByText('Apple')).not.toBeInTheDocument();
  });

  it('selects option on click', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <Combobox options={options} aria-label="Fruit" onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByText('Cherry'));
    expect(onValueChange).toHaveBeenCalledWith('cherry');
  });

  it('navigates with arrow keys', async () => {
    const { user } = render(<Combobox options={options} aria-label="Fruit" />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}');
    // First option should be highlighted
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });

  it('closes on Escape', async () => {
    const { user } = render(<Combobox options={options} aria-label="Fruit" />);
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  it('shows empty message when no options match', async () => {
    const { user } = render(
      <Combobox options={options} aria-label="Fruit" emptyMessage="Nothing found" />,
    );
    await user.type(screen.getByRole('combobox'), 'xyz');
    expect(await screen.findByText('Nothing found')).toBeInTheDocument();
  });

  it('forwards ref', () => {
    let ref: HTMLInputElement | null = null;
    render(
      <Combobox
        options={options}
        aria-label="ref"
        ref={(el) => {
          ref = el;
        }}
      />,
    );
    expect(ref).toBeInstanceOf(HTMLInputElement);
  });
});

describe('Combobox variants', () => {
  it('respects disabled', () => {
    render(<Combobox options={options} aria-label="Fruit" disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('skips disabled options on selection', async () => {
    const onValueChange = vi.fn();
    const withDisabled = [...options, { value: 'kiwi', label: 'Kiwi', disabled: true }];
    const { user } = render(
      <Combobox options={withDisabled} aria-label="Fruit" onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByText('Kiwi'));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('supports controlled input value', async () => {
    const onInputChange = vi.fn();
    const { user } = render(
      <Combobox
        options={options}
        aria-label="Fruit"
        inputValue="ban"
        onInputChange={onInputChange}
      />,
    );
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByText('Banana')).toBeInTheDocument();
    expect(screen.queryByText('Apple')).not.toBeInTheDocument();
  });

  it('supports controlled value', () => {
    render(<Combobox options={options} aria-label="Fruit" value="cherry" />);
    expect(screen.getByRole('combobox')).toHaveValue('Cherry');
  });
});

describe('Combobox height', () => {
  it('has the md Input height in any font', async () => {
    const rules = await stylexRules(require.resolve('./combobox.styles.ts'));
    render(<Combobox options={options} aria-label="Fruit" />);
    const css = rulesFor(screen.getByRole('combobox'), rules);
    expect(css).toContain(`line-height:${String(lineHeight.none)}`);
    expect(css).toMatch(/height:calc\(var\(--\w+\) \* var\(--\w+\) \+ 2 \* var\(--\w+\) \+ 2px\)/);
  });
});
