import * as stylex from '@stylexjs/stylex';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, runAxe, screen } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Suggestion } from './suggestion';

const probe = stylex.create({ accent: { outlineColor: 'rebeccapurple' } });

const prompts = ['Summarize this page', 'Write a haiku', 'Explain like I am five'];

function Row({ onSelect, wrap }: { onSelect?: (text: string) => void; wrap?: boolean }) {
  return (
    <Suggestion.Root onSelect={onSelect} wrap={wrap} data-testid="row">
      {prompts.map((text) => (
        <Suggestion.Item key={text}>{text}</Suggestion.Item>
      ))}
    </Suggestion.Root>
  );
}

async function rules() {
  return stylexRules(require.resolve('./suggestion.styles.ts'));
}

// jsdom has no layout, so each test sets the scroll box sizes it needs.
function size(element: HTMLElement, box: { scrollWidth: number; clientWidth: number }) {
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: box.scrollWidth });
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: box.clientWidth });
}

// jsdom has no ResizeObserver. The stub keeps each callback, so a test can report a resize.
let resizes: (() => void)[] = [];

beforeEach(() => {
  resizes = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resizes.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function resize() {
  act(() => resizes.forEach((callback) => callback()));
}

describe('Suggestion', () => {
  it('renders a named group of buttons', () => {
    render(<Row />);
    const group = screen.getByRole('group', { name: 'Suggestions' });
    expect(group.querySelectorAll('button')).toHaveLength(3);
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveAttribute('type', 'button');
      expect(button).toHaveAttribute('data-variant', 'outline');
      expect(button).toHaveAttribute('data-size', 'sm');
    }
  });

  it('takes a label for the group', () => {
    render(<Suggestion.Root aria-label="Try one" />);
    expect(screen.getByRole('group', { name: 'Try one' })).toBeInTheDocument();
  });

  it('calls onSelect with the text of the clicked item', async () => {
    const onSelect = vi.fn();
    const { user } = render(<Row onSelect={onSelect} />);
    await user.click(screen.getByRole('button', { name: 'Write a haiku' }));
    expect(onSelect).toHaveBeenCalledWith('Write a haiku');
  });

  it('calls onSelect on Enter and Space', async () => {
    const onSelect = vi.fn();
    const { user } = render(<Row onSelect={onSelect} />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Summarize this page' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.tab();
    await user.keyboard(' ');
    expect(onSelect.mock.calls).toEqual([['Summarize this page'], ['Write a haiku']]);
  });

  it('uses value when the children are not a string', async () => {
    const onSelect = vi.fn();
    const { user } = render(
      <Suggestion.Root onSelect={onSelect}>
        <Suggestion.Item value="Plan a trip to Rome">
          <span aria-hidden="true">✈</span> Plan a trip
        </Suggestion.Item>
      </Suggestion.Root>,
    );
    await user.click(screen.getByRole('button', { name: /Plan a trip/ }));
    expect(onSelect).toHaveBeenCalledWith('Plan a trip to Rome');
  });

  it('calls the item onClick, and skips onSelect when it prevents the default', async () => {
    const onSelect = vi.fn();
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const { user } = render(
      <Suggestion.Root onSelect={onSelect}>
        <Suggestion.Item onClick={onClick}>Retry</Suggestion.Item>
      </Suggestion.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('does not submit a form around it', async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const { user } = render(
      <form onSubmit={onSubmit}>
        <Row />
      </form>,
    );
    await user.click(screen.getByRole('button', { name: 'Write a haiku' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('scrolls a focused item into view', async () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const { user } = render(<Row />);
    await user.tab();
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
  });

  describe('fade', () => {
    it('fades only the side with more items', () => {
      render(<Row />);
      const row = screen.getByTestId('row');
      size(row, { scrollWidth: 600, clientWidth: 300 });
      resize();
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-left')).toBe('0');
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-right')).toBe('1');

      row.scrollLeft = 150;
      row.dispatchEvent(new Event('scroll'));
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-left')).toBe('1');
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-right')).toBe('1');

      row.scrollLeft = 300;
      row.dispatchEvent(new Event('scroll'));
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-left')).toBe('1');
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-right')).toBe('0');
    });

    it('maps the start to the right in a right-to-left row', () => {
      render(
        <div style={{ direction: 'rtl' }}>
          <Row />
        </div>,
      );
      const row = screen.getByTestId('row');
      size(row, { scrollWidth: 600, clientWidth: 300 });
      resize();
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-right')).toBe('0');
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-left')).toBe('1');

      row.scrollLeft = -300;
      row.dispatchEvent(new Event('scroll'));
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-right')).toBe('1');
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-left')).toBe('0');
    });

    it('shows no fade when the items fit', () => {
      render(<Row />);
      const row = screen.getByTestId('row');
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-left')).toBe('0');
      expect(row.style.getPropertyValue('--mtx-suggestion-fade-right')).toBe('0');
    });

    it('masks the row and hides its scrollbar', async () => {
      const css = rulesFor(render(<Row />).getByTestId('row'), await rules());
      expect(css).toContain('overflow-x:auto');
      expect(css).toContain('scrollbar-width:none');
      expect(css).toMatch(/mask-image:linear-gradient/);
    });
  });

  describe('wrap', () => {
    it('wraps the items, with no scroll and no fade', async () => {
      const css = rulesFor(render(<Row wrap />).getByTestId('row'), await rules());
      expect(css).toContain('flex-wrap:wrap');
      expect(css).toContain('mask-image:none');
      expect(screen.getByTestId('row').style.getPropertyValue('--mtx-suggestion-fade-left')).toBe(
        '',
      );
    });

    it('lets an item that is wider than the row wrap its text', async () => {
      const css = rulesFor(
        render(<Row wrap />).getByRole('button', { name: 'Write a haiku' }),
        await rules(),
      );
      expect(screen.getByTestId('row')).toHaveAttribute('data-wrap');
      expect(css).toMatch(/\[data-wrap\][^{]*\{white-space:normal/);
      expect(css).toMatch(/\[data-wrap\][^{]*\{max-width:100%/);
      expect(css).toMatch(/\[data-wrap\][^{]*\{flex-shrink:1/);
    });
  });

  describe('items', () => {
    it('do not wrap or shrink, and are fully rounded', async () => {
      const css = rulesFor(
        render(<Row />).getByRole('button', { name: 'Write a haiku' }),
        await rules(),
      );
      expect(css).toContain('flex-shrink:0');
      expect(css).toContain('white-space:nowrap');
      expect(css).toMatch(/border-radius:var\(/);
    });

    it('enter with a short stagger that reduced motion turns off', async () => {
      const css = rulesFor(
        render(<Row />).getByRole('button', { name: 'Write a haiku' }),
        await rules(),
      );
      expect(css).toMatch(/animation-name:/);
      expect(css).toMatch(/:nth-child\(2\)\{animation-delay:\.03s/);
      expect(css).toMatch(/reduce\)[^{]*\{[^}]*animation-name:none/);
    });

    it('enter with no motion when animation is off', async () => {
      const { MatixProvider } = await import('@matixui/core');
      const css = rulesFor(
        render(
          <MatixProvider animate={false}>
            <Row />
          </MatixProvider>,
        ).getByRole('button', { name: 'Write a haiku' }),
        await rules(),
      );
      expect(css).not.toMatch(/animation-name:/);
    });
  });

  it('passes sx and className through', () => {
    // className is not in the public props; Base UI composition and stylex.props() still pass one.
    const cls = (className: string) => ({ className }) as unknown as Record<string, never>;
    const accent = stylex.props(probe.accent).className!;
    render(
      <Suggestion.Root sx={probe.accent} {...cls('row')} data-testid="row">
        <Suggestion.Item sx={probe.accent} {...cls('item')}>
          One
        </Suggestion.Item>
      </Suggestion.Root>,
    );
    const row = screen.getByTestId('row');
    expect(row.className).toContain(accent);
    expect(row.className).toContain('row');
    const item = screen.getByRole('button', { name: 'One' });
    expect(item.className).toContain(accent);
    expect(item.className).toContain('item');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Row />);
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
