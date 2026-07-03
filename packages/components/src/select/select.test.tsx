import { render, screen, waitFor } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Select, SelectItem } from './select';

const options = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];

describe('Select', () => {
  it('renders without crashing', () => {
    render(<Select options={options} aria-label="Fruit" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<Select options={options} aria-label="Fruit" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('shows placeholder text', () => {
    render(<Select options={options} placeholder="Pick a fruit" aria-label="Fruit" />);
    expect(screen.getByText('Pick a fruit')).toBeInTheDocument();
  });

  it('opens dropdown on click', async () => {
    const { user } = render(<Select options={options} aria-label="Fruit" />);
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });

  it('shows all options when open', async () => {
    const { user } = render(<Select options={options} aria-label="Fruit" />);
    await user.click(screen.getByRole('combobox'));
    await screen.findByRole('listbox');
    expect(screen.getByText('Apple')).toBeInTheDocument();
    expect(screen.getByText('Banana')).toBeInTheDocument();
    expect(screen.getByText('Cherry')).toBeInTheDocument();
  });

  it('selects an option on click', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <Select options={options} aria-label="Fruit" onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByText('Banana'));
    expect(onValueChange.mock.lastCall?.[0]).toBe('banana');
  });

  it('closes on Escape', async () => {
    const { user } = render(<Select options={options} aria-label="Fruit" />);
    await user.click(screen.getByRole('combobox'));
    await screen.findByRole('listbox');
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  it('renders compositional SelectItem children', async () => {
    const { user } = render(
      <Select aria-label="Fruit">
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
      </Select>,
    );
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByText('Apple')).toBeInTheDocument();
  });
});

describe('Select composition', () => {
  it('renders below position', async () => {
    const { user } = render(<Select options={options} position="below" aria-label="Fruit" />);
    screen.getByRole('combobox').focus();
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });

  it('renders disabled options', async () => {
    const withDisabled = [...options, { value: 'kiwi', label: 'Kiwi', disabled: true }];
    const { user } = render(<Select options={withDisabled} aria-label="Fruit" />);
    screen.getByRole('combobox').focus();
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox');
    expect(screen.getByRole('option', { name: 'Kiwi' })).toHaveAttribute('aria-disabled', 'true');
  });
});
