import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { useState } from 'react';
import { renderToString } from 'react-dom/server';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, within } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { FileTree } from './file-tree';
import type { FileTreeRootProps } from './file-tree';

const testSx = stylex.create({ custom: { color: 'red' } });

function Project(props: Partial<FileTreeRootProps>) {
  return (
    <FileTree.Root aria-label="Changed files" defaultExpanded={['src']} {...props}>
      <FileTree.Folder path="src">
        <FileTree.Folder path="src/components">
          <FileTree.File path="src/components/button.tsx" />
          <FileTree.File path="src/components/badge.tsx" />
        </FileTree.Folder>
        <FileTree.File path="src/app.tsx">
          <FileTree.Actions>M</FileTree.Actions>
        </FileTree.File>
        <FileTree.File path="src/api.ts" />
      </FileTree.Folder>
      <FileTree.File path="package.json" />
      <FileTree.File path="README.md" />
    </FileTree.Root>
  );
}

const item = (name: string | RegExp) => screen.getByRole('treeitem', { name });
const focused = () => document.activeElement as HTMLElement;

describe('FileTree structure', () => {
  it('renders a tree with items, groups, and levels', () => {
    render(<Project />);
    const tree = screen.getByRole('tree', { name: 'Changed files' });
    expect(within(tree).getAllByRole('treeitem')).toHaveLength(6);
    expect(item('src')).toHaveAttribute('aria-level', '1');
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
    expect(item('components')).toHaveAttribute('aria-level', '2');
    expect(item('components')).toHaveAttribute('aria-expanded', 'false');
    expect(within(item('src')).getAllByRole('group')).toHaveLength(1);
    expect(item('README.md')).toHaveAttribute('aria-level', '1');
  });

  it('names a file by the last segment of its path, or by `name`', () => {
    render(
      <FileTree.Root aria-label="Files">
        <FileTree.File path="docs/guide/intro.md" />
        <FileTree.File path="docs/guide/setup.md" name="Setup guide" />
      </FileTree.Root>,
    );
    expect(item('intro.md')).toHaveAttribute('data-path', 'docs/guide/intro.md');
    expect(item('Setup guide')).toBeInTheDocument();
  });

  it('marks files with `aria-selected` and leaves it off folders', () => {
    render(<Project defaultSelectedPath="src/app.tsx" />);
    expect(item(/^app\.tsx/)).toHaveAttribute('aria-selected', 'true');
    expect(item('api.ts')).toHaveAttribute('aria-selected', 'false');
    expect(item('src')).not.toHaveAttribute('aria-selected');
  });

  it('includes the actions in the name of the item', () => {
    render(<Project />);
    expect(item('app.tsx M')).toBeInTheDocument();
  });

  it('gives a long name a title', () => {
    const long = 'a-very-long-file-name-that-does-not-fit-in-the-row.test.tsx';
    render(
      <FileTree.Root aria-label="Files">
        <FileTree.File path={`src/${long}`} />
      </FileTree.Root>,
    );
    expect(screen.getByText(long)).toHaveAttribute('title', long);
  });

  it('replaces the default icon and name', () => {
    render(
      <FileTree.Root aria-label="Files">
        <FileTree.File path="logo.svg">
          <FileTree.Icon>
            <svg data-testid="custom" />
          </FileTree.Icon>
          <FileTree.Name>
            logo<em>.svg</em>
          </FileTree.Name>
        </FileTree.File>
      </FileTree.Root>,
    );
    const icon = screen.getByTestId('custom').parentElement;
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(item('logo.svg').querySelectorAll('svg')).toHaveLength(1);
    expect(screen.getByText('.svg').tagName).toBe('EM');
  });

  it('puts any other child of a file in its row, so a wrapper of Actions works', () => {
    function Status() {
      return <FileTree.Actions>A</FileTree.Actions>;
    }
    render(
      <FileTree.Root aria-label="Files" defaultExpanded={['src']}>
        <FileTree.Folder path="src">
          <FileTree.Actions>1</FileTree.Actions>
          <FileTree.File path="src/new.ts">
            <Status />
          </FileTree.File>
        </FileTree.Folder>
      </FileTree.Root>,
    );
    expect(item('new.ts A')).toBeInTheDocument();
    expect(item(/^src 1/)).toBeInTheDocument();
  });

  it('hides the children of a closed folder', () => {
    render(<Project />);
    expect(screen.queryByRole('treeitem', { name: 'button.tsx' })).toBeNull();
  });

  it('renders the open state on the server', () => {
    const html = renderToString(<Project defaultSelectedPath="src/api.ts" />);
    expect(html).toContain('aria-expanded="true"');
    expect(html).toMatch(/aria-selected="true"[^>]*data-path="src\/api.ts"/);
  });
});

describe('FileTree pointer', () => {
  it('opens and closes a folder on click', async () => {
    const { user } = render(<Project />);
    await user.click(screen.getByText('components'));
    expect(item('components')).toHaveAttribute('aria-expanded', 'true');
    expect(item('button.tsx')).toBeVisible();
    await user.click(screen.getByText('components'));
    expect(item('components')).toHaveAttribute('aria-expanded', 'false');
  });

  it('selects a file on click and focuses it', async () => {
    const onSelect = vi.fn();
    const { user } = render(<Project onSelect={onSelect} />);
    await user.click(screen.getByText('api.ts'));
    expect(onSelect).toHaveBeenCalledWith('src/api.ts');
    expect(item('api.ts')).toHaveAttribute('aria-selected', 'true');
    expect(focused()).toBe(item('api.ts'));
  });

  it('does not select when a button in the actions takes the click', async () => {
    const onSelect = vi.fn();
    const { user } = render(
      <FileTree.Root aria-label="Files" onSelect={onSelect}>
        <FileTree.File path="a.ts">
          <FileTree.Actions>
            <button type="button" tabIndex={-1}>
              Revert
            </button>
          </FileTree.Actions>
        </FileTree.File>
      </FileTree.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Revert' }));
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe('FileTree keyboard', () => {
  it('has one tab stop: the first item, then the selected file', async () => {
    const { user, unmount } = render(<Project />);
    await user.tab();
    expect(focused()).toBe(item('src'));
    expect(screen.getAllByRole('treeitem').filter((el) => el.tabIndex === 0)).toHaveLength(1);
    unmount();

    const second = render(<Project defaultSelectedPath="src/api.ts" />);
    await second.user.tab();
    expect(focused()).toBe(item('api.ts'));
  });

  it('moves down and up through the visible items', async () => {
    const { user } = render(<Project />);
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe(item('components'));
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe(item(/^app\.tsx/));
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(focused()).toBe(item('src'));
    expect(item('src')).toHaveAttribute('tabindex', '0');
    expect(item('components')).toHaveAttribute('tabindex', '-1');
  });

  it('moves to the first and the last item with Home and End', async () => {
    const { user } = render(<Project />);
    await user.tab();
    await user.keyboard('{End}');
    expect(focused()).toBe(item('README.md'));
    await user.keyboard('{Home}');
    expect(focused()).toBe(item('src'));
  });

  it('opens a folder, then moves into it, with ArrowRight', async () => {
    const { user } = render(<Project />);
    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowRight}');
    expect(item('components')).toHaveAttribute('aria-expanded', 'true');
    expect(focused()).toBe(item('components'));
    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe(item('button.tsx'));
    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe(item('button.tsx'));
  });

  it('closes a folder, then moves to the parent, with ArrowLeft', async () => {
    const { user } = render(<Project defaultExpanded={['src', 'src/components']} />);
    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(focused()).toBe(item('button.tsx'));
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe(item('components'));
    await user.keyboard('{ArrowLeft}');
    expect(item('components')).toHaveAttribute('aria-expanded', 'false');
    expect(focused()).toBe(item('components'));
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe(item('src'));
    await user.keyboard('{ArrowLeft}');
    expect(item('src')).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe(item('src'));
  });

  it('swaps ArrowLeft and ArrowRight right to left', async () => {
    const { user } = render(
      <div dir="rtl">
        <Project />
      </div>,
    );
    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowLeft}');
    expect(item('components')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe(item('button.tsx'));
    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe(item('components'));
    await user.keyboard('{ArrowRight}');
    expect(item('components')).toHaveAttribute('aria-expanded', 'false');
  });

  it('toggles a folder with Enter and Space', async () => {
    const { user } = render(<Project />);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(item('src')).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard(' ');
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
  });

  it('selects a file with Enter and Space', async () => {
    const onSelect = vi.fn();
    const { user } = render(<Project onSelect={onSelect} />);
    await user.tab();
    await user.keyboard('{End}{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith('README.md');
    expect(item('README.md')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowUp} ');
    expect(onSelect).toHaveBeenLastCalledWith('package.json');
    expect(item('README.md')).toHaveAttribute('aria-selected', 'false');
  });

  // Only Date is fake: the type-ahead reads the clock, and user-event keeps its real timers.
  function clock() {
    vi.useFakeTimers({ toFake: ['Date'] });
    return { pause: () => vi.setSystemTime(Date.now() + 600) };
  }

  it('moves to the next item that starts with the typed letter', async () => {
    const { pause } = clock();
    try {
      const { user } = render(<Project />);
      await user.tab();
      await user.keyboard('a');
      expect(focused()).toBe(item(/^app\.tsx/));
      await user.keyboard('a');
      expect(focused()).toBe(item('api.ts'));
      await user.keyboard('a');
      expect(focused()).toBe(item(/^app\.tsx/));
      pause();
      await user.keyboard('R');
      expect(focused()).toBe(item('README.md'));
    } finally {
      vi.useRealTimers();
    }
  });

  it('matches several typed letters as one prefix until a pause', async () => {
    const { pause } = clock();
    try {
      const { user } = render(<Project />);
      await user.tab();
      await user.keyboard('ap');
      expect(focused()).toBe(item(/^app\.tsx/));
      await user.keyboard('i');
      expect(focused()).toBe(item('api.ts'));
      pause();
      await user.keyboard('p');
      expect(focused()).toBe(item('package.json'));
    } finally {
      vi.useRealTimers();
    }
  });

  it('ignores letters that match no item', async () => {
    const { user } = render(<Project />);
    await user.tab();
    await user.keyboard('z');
    expect(focused()).toBe(item('src'));
  });

  it('gives the tab stop to the folder when its focused child hides', async () => {
    const { user } = render(<Project defaultExpanded={['src', 'src/components']} />);
    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(focused()).toBe(item('button.tsx'));
    await user.click(screen.getByText('src'));
    expect(item('src')).toHaveAttribute('tabindex', '0');
  });
});

describe('FileTree state', () => {
  it('supports controlled expansion', async () => {
    const onExpandedChange = vi.fn();
    const { user, rerender } = render(
      <Project expanded={new Set(['src'])} onExpandedChange={onExpandedChange} />,
    );
    await user.click(screen.getByText('components'));
    expect(onExpandedChange).toHaveBeenCalledWith(['src', 'src/components']);
    expect(item('components')).toHaveAttribute('aria-expanded', 'false');
    rerender(<Project expanded={['src', 'src/components']} onExpandedChange={onExpandedChange} />);
    expect(item('components')).toHaveAttribute('aria-expanded', 'true');
  });

  it('supports controlled selection', async () => {
    function Controlled() {
      const [path, setPath] = useState<string | null>('README.md');
      return (
        <>
          <Project selectedPath={path} onSelect={setPath} />
          <output>{path ?? 'none'}</output>
          <button type="button" onClick={() => setPath(null)}>
            Clear
          </button>
        </>
      );
    }
    const { user } = render(<Controlled />);
    expect(item('README.md')).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByText('api.ts'));
    expect(screen.getByRole('status')).toHaveTextContent('src/api.ts');
    expect(item('api.ts')).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.queryAllByRole('treeitem', { selected: true })).toHaveLength(0);
  });

  it('keeps a controlled selection when the parent rejects the change', async () => {
    const onSelect = vi.fn();
    const { user } = render(<Project selectedPath="README.md" onSelect={onSelect} />);
    await user.click(screen.getByText('api.ts'));
    expect(onSelect).toHaveBeenCalledWith('src/api.ts');
    expect(item('README.md')).toHaveAttribute('aria-selected', 'true');
  });

  it('throws a clear error outside a root', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<FileTree.File path="a.ts" />)).toThrow(/inside FileTree.Root/);
    vi.mocked(console.error).mockRestore();
  });
});

describe('FileTree accessibility', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(
      <Project defaultExpanded={['src', 'src/components']} defaultSelectedPath="src/app.tsx" />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('FileTree styles', () => {
  it('applies sx to every part', () => {
    render(
      <FileTree.Root aria-label="Files" sx={testSx.custom} defaultExpanded={['src']}>
        <FileTree.Folder path="src" sx={testSx.custom}>
          <FileTree.File path="src/a.ts">
            <FileTree.Icon sx={testSx.custom} data-testid="icon" />
            <FileTree.Name sx={testSx.custom} />
            <FileTree.Actions sx={testSx.custom}>A</FileTree.Actions>
          </FileTree.File>
        </FileTree.Folder>
      </FileTree.Root>,
    );
    const custom = atomicClass(testSx.custom);
    expect(screen.getByRole('tree')).toHaveClass(custom);
    expect(item('src')).toHaveClass(custom);
    expect(screen.getByTestId('icon')).toHaveClass(custom);
    expect(screen.getByText('a.ts')).toHaveClass(custom);
    expect(screen.getByText('A')).toHaveClass(custom);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-tree' } as unknown as Record<string, never>;
    render(<FileTree.Root aria-label="Files" {...cast} />);
    const tree = screen.getByRole('tree');
    expect(tree).toHaveClass('my-tree');
    expect(tree.className).toContain('file-tree__styles.root');
  });

  it('truncates a long name with an ellipsis', async () => {
    const rules = await stylexRules(require.resolve('./file-tree.styles.ts'));
    render(
      <FileTree.Root aria-label="Files">
        <FileTree.File path="a.ts" />
      </FileTree.Root>,
    );
    const css = rulesFor(screen.getByText('a.ts'), rules);
    expect(css).toContain('text-overflow:ellipsis');
    expect(css).toContain('white-space:nowrap');
  });

  it('draws the focus ring on the row layer, not around the children', async () => {
    const rules = await stylexRules(require.resolve('./file-tree.styles.ts'));
    render(<Project />);
    const css = rulesFor(item('src'), rules);
    expect(css).toMatch(/:focus-visible::before\{box-shadow:inset 0 0 0 2px/);
  });
});
