import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, within } from '../test-utils';
import { StackTrace } from './stack-trace';
import { parseStack, type StackFrame } from './parse-stack';
import { styles } from './stack-trace.styles';

const testSx = stylex.create({ custom: { color: 'red' } });

const NODE = `TypeError: Cannot read properties of undefined (reading 'map')
    at renderList (/Users/me/app/src/list.tsx:12:19)
    at async loadPage (file:///Users/me/app/src/page.ts:40:3)
    at Object.<anonymous> (/Users/me/app/node_modules/react-dom/cjs/react-dom.development.js:1:2)
    at Module._compile (node:internal/modules/cjs/loader:1256:14)
    at node:internal/main/run_main_module:28:49`;

type Expected = Partial<StackFrame>;

describe('parseStack', () => {
  const cases: [string, string, { type?: string; message: string; frames: Expected[] }][] = [
    [
      'a Node error with app, async, dependency, and runtime frames',
      NODE,
      {
        type: 'TypeError',
        message: "Cannot read properties of undefined (reading 'map')",
        frames: [
          { fn: 'renderList', file: '/Users/me/app/src/list.tsx', line: 12, column: 19 },
          {
            fn: 'loadPage',
            file: 'file:///Users/me/app/src/page.ts',
            line: 40,
            column: 3,
            async: true,
          },
          { fn: 'Object.<anonymous>', internal: true },
          { fn: 'Module._compile', file: 'node:internal/modules/cjs/loader', internal: true },
          { fn: undefined, file: 'node:internal/main/run_main_module', line: 28, column: 49 },
        ],
      },
    ],
    [
      'a frame without a function name',
      'Error: boom\n    at /srv/index.js:3:9',
      {
        type: 'Error',
        message: 'boom',
        frames: [{ fn: undefined, file: '/srv/index.js', line: 3, column: 9, internal: false }],
      },
    ],
    [
      'Windows paths',
      'Error: boom\n    at main (C:\\Users\\me\\app\\index.js:3:9)\n    at C:\\Users\\me\\app\\node_modules\\x\\y.js:1:1',
      {
        type: 'Error',
        message: 'boom',
        frames: [
          { fn: 'main', file: 'C:\\Users\\me\\app\\index.js', line: 3, column: 9, internal: false },
          { file: 'C:\\Users\\me\\app\\node_modules\\x\\y.js', line: 1, internal: true },
        ],
      },
    ],
    [
      'webpack-internal URLs',
      'ReferenceError: x is not defined\n    at Page (webpack-internal:///(app-pages-browser)/./src/app/page.tsx:8:5)\n    at renderWithHooks (webpack-internal:///(app-pages-browser)/./node_modules/next/dist/react-dom.js:5:7)',
      {
        type: 'ReferenceError',
        message: 'x is not defined',
        frames: [
          {
            fn: 'Page',
            file: 'webpack-internal:///(app-pages-browser)/./src/app/page.tsx',
            line: 8,
            column: 5,
            internal: false,
          },
          { fn: 'renderWithHooks', internal: true },
        ],
      },
    ],
    [
      'a message with several lines',
      'AssertionError [ERR_ASSERTION]: Expected values to be equal:\n\n1 !== 2\n\n    at Context.<anonymous> (test/a.test.js:4:10)',
      {
        type: 'AssertionError [ERR_ASSERTION]',
        message: 'Expected values to be equal:\n\n1 !== 2',
        frames: [{ fn: 'Context.<anonymous>', file: 'test/a.test.js', line: 4 }],
      },
    ],
    [
      'frames with no position, a constructor, an alias, and eval',
      'Error: x\n    at Array.map (<anonymous>)\n    at new Store (/a/store.js:2:3)\n    at Object.run [as handler] (/a/run.js:5:6)\n    at eval (eval at compile (/a/c.js:1:1), <anonymous>:3:4)\n    at async Promise.all (index 0)\n    at <anonymous>',
      {
        type: 'Error',
        message: 'x',
        frames: [
          { fn: 'Array.map', file: '<anonymous>', line: undefined, internal: true },
          { fn: 'new Store', file: '/a/store.js', line: 2, column: 3 },
          { fn: 'Object.run [as handler]', file: '/a/run.js', line: 5, column: 6 },
          { fn: 'eval', file: '<anonymous>', line: 3, column: 4 },
          { fn: 'Promise.all', async: true, internal: true },
          { fn: undefined, file: '<anonymous>', internal: true },
        ],
      },
    ],
    [
      'the Firefox and Safari format',
      'TypeError: x is not a function\nrender@http://localhost:3000/src/app.js:10:5\nasync*load@http://localhost:3000/node_modules/@scope/lib/index.js:1:2\n@http://localhost:3000/src/main.js:3:1\n[native code]',
      {
        type: 'TypeError',
        message: 'x is not a function',
        frames: [
          { fn: 'render', file: 'http://localhost:3000/src/app.js', line: 10, column: 5 },
          {
            fn: 'load',
            file: 'http://localhost:3000/node_modules/@scope/lib/index.js',
            async: true,
            internal: true,
          },
          { fn: undefined, file: 'http://localhost:3000/src/main.js', line: 3, column: 1 },
          { raw: '[native code]', parsed: false, internal: false },
        ],
      },
    ],
    [
      'an error without a type',
      'something went wrong\n    at run (/a.js:1:1)',
      { type: undefined, message: 'something went wrong', frames: [{ fn: 'run' }] },
    ],
    [
      'a type without a message, and an "Uncaught" mark',
      'Uncaught RangeError\n    at f (/a.js:1:1)',
      { type: 'RangeError', message: '', frames: [{ fn: 'f' }] },
    ],
    [
      'prose that starts with "at" in the message',
      'Error: failed\nat least one test must run\n    at f (/a.js:1:1)',
      { type: 'Error', message: 'failed\nat least one test must run', frames: [{ fn: 'f' }] },
    ],
    [
      'lines after the first frame that are not frames, and CRLF line ends',
      'Error: outer\r\n    at f (/a.js:1:1)\r\n  [cause]: Error: inner\r\n    at g (/b.js:2:2)',
      {
        type: 'Error',
        message: 'outer',
        frames: [
          { fn: 'f' },
          { raw: '[cause]: Error: inner', parsed: false },
          { fn: 'g', file: '/b.js' },
        ],
      },
    ],
    [
      'text with no frames',
      'Segmentation fault (core dumped)',
      { type: undefined, message: 'Segmentation fault (core dumped)', frames: [] },
    ],
    ['an empty string', '', { type: undefined, message: '', frames: [] }],
  ];

  it.each(cases)('parses %s', (_, trace, expected) => {
    const result = parseStack(trace);
    expect(result.type).toBe(expected.type);
    expect(result.message).toBe(expected.message);
    expect(result.frames).toHaveLength(expected.frames.length);
    expected.frames.forEach((frame, i) => expect(result.frames[i]).toMatchObject(frame));
  });

  it('keeps the raw line of each frame', () => {
    expect(parseStack(NODE).frames[0].raw).toBe('at renderList (/Users/me/app/src/list.tsx:12:19)');
  });
});

function Trace({ onFilePathClick }: { onFilePathClick?: (...args: unknown[]) => void }) {
  return (
    <StackTrace.Root trace={NODE} onFilePathClick={onFilePathClick} defaultOpen>
      <StackTrace.Trigger />
      <StackTrace.CopyButton />
      <StackTrace.Content />
    </StackTrace.Root>
  );
}

describe('StackTrace trigger', () => {
  it('shows the type and the message on an error line', () => {
    render(<Trace />);
    const header = screen.getByRole('button', { name: /^TypeError: Cannot read/ });
    expect(header).toHaveAttribute('data-status', 'error');
    expect(screen.getByText('TypeError')).toBeVisible();
    expect(screen.getByText("Cannot read properties of undefined (reading 'map')")).toBeVisible();
  });

  it('shows only the message when there is no type', () => {
    render(
      <StackTrace.Root trace="boom">
        <StackTrace.Trigger />
      </StackTrace.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName('boom');
  });

  it('opens and closes the frame list', async () => {
    const user = userEvent.setup();
    render(
      <StackTrace.Root trace={NODE}>
        <StackTrace.Trigger />
        <StackTrace.Content />
      </StackTrace.Root>,
    );
    const header = screen.getByRole('button');
    expect(header).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('list')).toBeNull();
    await user.click(header);
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('list')).toBeVisible();
  });

  it('composes the error parts', () => {
    render(
      <StackTrace.Root trace={NODE}>
        <StackTrace.Trigger>
          <StackTrace.Error>
            <StackTrace.ErrorMessage />
            {' ('}
            <StackTrace.ErrorType />)
          </StackTrace.Error>
        </StackTrace.Trigger>
      </StackTrace.Root>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName(
      "Cannot read properties of undefined (reading 'map') (TypeError)",
    );
  });
});

describe('StackTrace frames', () => {
  it('lists app frames and collapses a run of internal frames', async () => {
    const user = userEvent.setup();
    render(<Trace />);
    const list = screen.getAllByRole('list')[0];
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('renderList /Users/me/app/src/list.tsx:12:19');
    expect(items[1]).toHaveTextContent('async loadPage file:///Users/me/app/src/page.ts:40:3');
    const run = screen.getByRole('button', { name: '3 internal frames' });
    expect(run).toHaveAttribute('aria-expanded', 'false');
    await user.click(run);
    expect(run).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Module._compile')).toBeVisible();
  });

  it('dims internal frames and keeps app frames in the base color', async () => {
    const user = userEvent.setup();
    render(<Trace />);
    await user.click(screen.getByRole('button', { name: '3 internal frames' }));
    const dim = atomicClass(styles.internal);
    expect(screen.getByText('renderList').closest('li')).not.toHaveClass(dim);
    expect(screen.getByText('Module._compile').closest('li')).toHaveClass(dim);
    expect(screen.getByText('Object.<anonymous>').closest('li')).toHaveClass(dim);
  });

  it('shows a single internal frame in the list, dim', () => {
    render(
      <StackTrace.Root trace={'Error: x\n    at a (/a.js:1:1)\n    at b (node:fs:2:2)'} defaultOpen>
        <StackTrace.Content />
      </StackTrace.Root>,
    );
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('b').closest('li')).toHaveClass(atomicClass(styles.internal));
  });

  it('lists every frame with `collapseInternal={false}`', () => {
    render(
      <StackTrace.Root trace={NODE} defaultOpen>
        <StackTrace.Content>
          <StackTrace.Frames collapseInternal={false} />
        </StackTrace.Content>
      </StackTrace.Root>,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
  });

  it('translates the text of a collapsed run', () => {
    render(
      <StackTrace.Root trace={NODE} defaultOpen>
        <StackTrace.Content>
          <StackTrace.Frames labels={{ internalFrames: (n) => `${n} interne Frames` }} />
        </StackTrace.Content>
      </StackTrace.Root>,
    );
    expect(screen.getByRole('button', { name: '3 interne Frames' })).toBeVisible();
  });

  it('shows a line that is not a frame as it is', () => {
    render(
      <StackTrace.Root
        trace={'Error: x\n    at f (/a.js:1:1)\n    ... 4 lines matching'}
        defaultOpen
      >
        <StackTrace.Content />
      </StackTrace.Root>,
    );
    expect(screen.getByText('... 4 lines matching').tagName).toBe('LI');
  });
});

describe('StackTrace file paths', () => {
  it('shows the paths as text without `onFilePathClick`', () => {
    render(<Trace />);
    expect(screen.queryByRole('button', { name: /list\.tsx/ })).toBeNull();
    expect(screen.getByText('/Users/me/app/src/list.tsx:12:19').tagName).toBe('SPAN');
  });

  it('calls `onFilePathClick` with the path, the line, and the column', async () => {
    const user = userEvent.setup();
    const onFilePathClick = vi.fn();
    render(<Trace onFilePathClick={onFilePathClick} />);
    await user.click(screen.getByRole('button', { name: '/Users/me/app/src/list.tsx:12:19' }));
    expect(onFilePathClick).toHaveBeenCalledWith('/Users/me/app/src/list.tsx', 12, 19);
  });

  it('opens a path with the keyboard', async () => {
    const user = userEvent.setup();
    const onFilePathClick = vi.fn();
    render(<Trace onFilePathClick={onFilePathClick} />);
    screen.getByRole('button', { name: 'file:///Users/me/app/src/page.ts:40:3' }).focus();
    await user.keyboard('{Enter}');
    expect(onFilePathClick).toHaveBeenCalledWith('file:///Users/me/app/src/page.ts', 40, 3);
  });

  it('keeps a frame with no position as text', () => {
    render(
      <StackTrace.Root
        trace={'Error: x\n    at a (/a.js:1:1)\n    at Array.map (<anonymous>)'}
        onFilePathClick={() => {}}
        defaultOpen
      >
        <StackTrace.Content />
      </StackTrace.Root>,
    );
    expect(screen.getByText('<anonymous>').tagName).toBe('SPAN');
  });
});

describe('StackTrace copy', () => {
  it('copies the raw trace', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(<Trace />);
    await user.click(screen.getByRole('button', { name: 'Copy stack trace' }));
    expect(writeText).toHaveBeenCalledWith(NODE);
  });
});

describe('StackTrace accessibility', () => {
  it('has no accessibility violations, closed and open', async () => {
    const { container, rerender } = render(<Trace onFilePathClick={() => {}} />);
    expect(await axe(container)).toHaveNoViolations();
    rerender(
      <StackTrace.Root trace={NODE}>
        <StackTrace.Trigger />
        <StackTrace.CopyButton />
        <StackTrace.Content />
      </StackTrace.Root>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('StackTrace styles', () => {
  it('applies sx to every part', () => {
    render(
      <StackTrace.Root trace={NODE} defaultOpen sx={testSx.custom} data-testid="root">
        <StackTrace.Trigger sx={testSx.custom}>
          <StackTrace.Error sx={testSx.custom} data-testid="error">
            <StackTrace.ErrorType sx={testSx.custom} data-testid="type" />
            <StackTrace.ErrorMessage sx={testSx.custom} data-testid="message" />
          </StackTrace.Error>
        </StackTrace.Trigger>
        <StackTrace.CopyButton sx={testSx.custom} />
        <StackTrace.Content sx={testSx.custom} data-testid="content">
          <StackTrace.Frames sx={testSx.custom} data-testid="frames" />
        </StackTrace.Content>
      </StackTrace.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'error', 'type', 'message', 'content', 'frames']) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByRole('button', { name: /^TypeError/ })).toHaveClass(custom);
    expect(screen.getByRole('button', { name: 'Copy stack trace' })).toHaveClass(custom);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-frames' } as unknown as Record<string, never>;
    render(
      <StackTrace.Root trace={NODE} defaultOpen>
        <StackTrace.Content>
          <StackTrace.Frames data-testid="frames" {...cast} />
        </StackTrace.Content>
      </StackTrace.Root>,
    );
    const frames = screen.getByTestId('frames');
    expect(frames).toHaveClass('my-frames');
    expect(frames).toHaveClass(atomicClass(styles.frames));
  });
});
