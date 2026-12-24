import { lazy, type ReactNode } from 'react';
import { act, render, screen, waitFor } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import * as stylex from '@stylexjs/stylex';
import { Select, SelectGroup, SelectItem } from './select';
import { styles } from './select.styles';
import { lineHeight } from '@matixui/tokens/typography.stylex';
import { rulesFor, stylexRules } from '../test-stylex';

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

  it.each(['sm', 'md', 'lg'] as const)('applies the %s size to the trigger', (size) => {
    render(<Select options={options} aria-label="Fruit" size={size} />);
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('data-size', size);
    for (const className of stylex.props(styles[size]).className?.split(/\s+/) ?? []) {
      expect(trigger.classList).toContain(className);
    }
  });

  it('defaults to the md size', () => {
    render(<Select options={options} aria-label="Fruit" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('data-size', 'md');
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

  it('mutes the placeholder and not a chosen value', () => {
    const muted = stylex.props(styles.valuePlaceholder).className!;
    const { unmount } = render(
      <Select options={options} placeholder="Pick a fruit" aria-label="Fruit" />,
    );
    expect(screen.getByText('Pick a fruit')).toHaveClass(muted);
    unmount();
    render(<Select options={options} defaultValue="apple" aria-label="Fruit" />);
    expect(screen.getByText('Apple')).not.toHaveClass(muted);
  });

  it('keeps a long value on one line', async () => {
    const rules = await stylexRules(require.resolve('./select.styles.ts'));
    render(<Select options={options} placeholder="Pick a fruit" aria-label="Fruit" />);
    const css = rulesFor(screen.getByText('Pick a fruit'), rules);
    expect(css).toContain('white-space:nowrap');
    expect(css).toContain('text-overflow:ellipsis');
    expect(css).toContain('min-width:0');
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

describe('Select trigger label', () => {
  it('shows the selected option label, not its raw value', () => {
    render(<Select options={options} value="banana" aria-label="Fruit" />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
  });

  it('shows the label for an intentionally empty value', () => {
    // A "System default" choice carries value="" — rendering the raw value
    // would leave the trigger blank rather than naming the current selection.
    const withDefault = [{ value: '', label: 'System Default' }, ...options];
    render(<Select options={withDefault} value="" aria-label="Fruit" />);
    expect(screen.getByRole('combobox')).toHaveTextContent('System Default');
  });

  it('resolves labels from the items map for compositional children', () => {
    render(
      <Select value="apple" items={{ apple: 'Apple', banana: 'Banana' }} aria-label="Fruit">
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
      </Select>,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
  });

  it('reads the label from SelectItem children', () => {
    render(
      <Select value="apple" aria-label="Fruit">
        <SelectItem value="all">All fruit</SelectItem>
        <>
          <SelectGroup label="Fruits">
            {['apple', 'banana'].map((fruit) => (
              <SelectItem key={fruit} value={fruit}>
                {fruit.toUpperCase()}
              </SelectItem>
            ))}
          </SelectGroup>
        </>
      </Select>,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('APPLE');
  });

  it('updates the label from children after a selection', async () => {
    const { user } = render(
      <Select defaultValue="" aria-label="Fruit">
        <SelectItem value="">All fruit</SelectItem>
        <SelectItem value="apple">Apple</SelectItem>
      </Select>,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('All fruit');
    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: 'Apple' }));
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
  });

  it('prefers items over the children', () => {
    render(
      <Select value="apple" items={{ apple: 'Short' }} aria-label="Fruit">
        <SelectItem value="apple">A long label</SelectItem>
      </Select>,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Short');
  });

  it('falls back to the value when no item matches', () => {
    render(
      <Select value="apple" aria-label="Fruit">
        <SelectItem value="banana">Banana</SelectItem>
      </Select>,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('apple');
  });
});

describe('Select trigger label from lazy children', () => {
  const lazyNode = (init: () => unknown) =>
    ({ $$typeof: Symbol.for('react.lazy'), _payload: {}, _init: init }) as unknown as ReactNode;
  const ready = (node: ReactNode) => lazyNode(() => node);
  const apple = <SelectItem value="apple">Apple</SelectItem>;
  const trigger = () => screen.getByRole('combobox');
  const show = (children: ReactNode) =>
    render(
      <Select value="apple" aria-label="Fruit">
        {children}
      </Select>,
    );

  it.each<[string, ReactNode]>([
    ['the whole children', ready([<SelectItem key="a" value="all" />, apple])],
    ['a group', ready(<SelectGroup label="Fruits">{apple}</SelectGroup>)],
    ['the children of a group', <SelectGroup label="Fruits">{ready([apple])}</SelectGroup>],
    ['one item', [<SelectItem key="a" value="all" />, ready(apple)]],
    ['the children of an item', <SelectItem value="apple">{ready('Apple')}</SelectItem>],
    ['a lazy node in a lazy node', ready(ready(apple))],
    ['a Set', new Set([apple])],
  ])('reads %s', (_, children) => {
    show(children);
    expect(trigger()).toHaveTextContent('Apple');
  });

  it('waits for a pending node, with no Suspense boundary', async () => {
    let resolve!: (module: { default: never }) => void;
    const Item = lazy(() => new Promise<{ default: never }>((done) => (resolve = done)));
    const { container } = show(Item as unknown as ReactNode);
    expect(container).toBeEmptyDOMElement();
    await act(async () => resolve({ default: apple as never }));
    expect(trigger()).toHaveTextContent('Apple');
  });

  it('waits for a promise', async () => {
    const children = Promise.resolve(apple);
    await act(async () => {
      show(children);
    });
    expect(trigger()).toHaveTextContent('Apple');
  });

  it('does not wait when a ready item matches', () => {
    const pending = lazyNode(() => {
      throw new Promise(() => {});
    });
    show([pending, <SelectItem key="a" value="apple" children="Apple" />]);
    expect(trigger()).toHaveTextContent('Apple');
  });

  it.each<[string, ReactNode]>([
    [
      'a failed node',
      lazyNode(() => {
        throw new Error('failed');
      }),
    ],
    [
      'an unknown shape',
      { $$typeof: Symbol.for('react.lazy'), _payload: {} } as unknown as ReactNode,
    ],
    ['an unknown object', { $$typeof: Symbol.for('react.future') } as unknown as ReactNode],
  ])('falls back to the value for %s', (_, node) => {
    show(node);
    expect(trigger()).toHaveTextContent('apple');
  });

  it('ignores a NaN child', () => {
    show([NaN, apple]);
    expect(trigger()).toHaveTextContent('Apple');
  });

  it('does not consume a one-time iterator', () => {
    const items = [apple].values();
    show(items);
    expect(trigger()).toHaveTextContent('apple');
    expect([...items]).toHaveLength(1);
  });

  it('does not read the children when items is set', () => {
    const init = vi.fn();
    render(
      <Select value="apple" items={{ apple: 'Short' }} aria-label="Fruit">
        {lazyNode(init)}
      </Select>,
    );
    expect(trigger()).toHaveTextContent('Short');
    expect(init).not.toHaveBeenCalled();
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

describe('Select height', () => {
  it('has a line height that does not depend on the font', async () => {
    const rules = await stylexRules(require.resolve('./select.styles.ts'));
    render(<Select options={options} aria-label="Fruit" />);
    expect(rulesFor(screen.getByRole('combobox'), rules)).toContain(
      `line-height:${String(lineHeight.none)}`,
    );
  });
});
