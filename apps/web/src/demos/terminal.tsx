'use client';

import { useEffect, useState } from 'react';
import { Terminal } from '@matixui/components/terminal';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;
const stack = [layout.flex, layout.col, layout.gap4] as const;

const GREEN = '\x1b[32m';
const DIM = '\x1b[2m';
const RESET = '\x1b[0m';

const TEST_LINES = [
  'bun test v1.3.2',
  '',
  'src/button.test.tsx:',
  `${GREEN}✓${RESET} Button > renders its label ${DIM}[4.21ms]${RESET}`,
  `${GREEN}✓${RESET} Button > calls onClick ${DIM}[1.08ms]${RESET}`,
  `${GREEN}✓${RESET} Button > is disabled while loading ${DIM}[0.94ms]${RESET}`,
  '',
  'src/dialog.test.tsx:',
  `${GREEN}✓${RESET} Dialog > opens from the trigger ${DIM}[12.40ms]${RESET}`,
  `${GREEN}✓${RESET} Dialog > closes on Escape ${DIM}[6.73ms]${RESET}`,
  `${GREEN}✓${RESET} Dialog > returns focus to the trigger ${DIM}[5.02ms]${RESET}`,
  '',
  ` ${GREEN}6 pass${RESET}`,
  ' 0 fail',
  ' 14 expect() calls',
  'Ran 6 tests across 2 files. [182.00ms]',
];

export function TerminalDefault() {
  const [shown, setShown] = useState(TEST_LINES.length);
  const streaming = shown < TEST_LINES.length;

  useEffect(() => {
    if (!streaming) return;
    const timer = setTimeout(() => setShown((count) => count + 1), 220);
    return () => clearTimeout(timer);
  }, [shown, streaming]);

  const output = TEST_LINES.slice(0, shown).join('\n');

  return (
    <div {...stylex.props(frame, stack)}>
      <Terminal.Root output={output} streaming={streaming} exitCode={streaming ? null : 0}>
        <Terminal.Trigger>
          <Terminal.Title>bun test</Terminal.Title>
          <Terminal.Status />
        </Terminal.Trigger>
        <Terminal.Actions>
          <Terminal.CopyButton />
        </Terminal.Actions>
        <Terminal.Content maxHeight={200} />
      </Terminal.Root>
      <div>
        <Button variant="outline" size="xs" onClick={() => setShown(0)} disabled={streaming}>
          Run again
        </Button>
      </div>
    </div>
  );
}

const BUILD_ERROR = `$ tsc -b && vite build
src/app.tsx:14:7 - error TS2322: Type 'string' is not assignable to type 'number'.

14   let count: number = 'three';
         ~~~~~

Found 1 error in src/app.tsx:14

error: script "build" exited with code 2`;

export function TerminalError() {
  return (
    <div {...stylex.props(frame)}>
      <Terminal.Root output={BUILD_ERROR} exitCode={2}>
        <Terminal.Trigger>
          <Terminal.Title>bun run build</Terminal.Title>
          <Terminal.Status />
        </Terminal.Trigger>
        <Terminal.Actions>
          <Terminal.CopyButton />
        </Terminal.Actions>
        <Terminal.Content />
      </Terminal.Root>
    </div>
  );
}

const INSTALL = [
  'bun install v1.3.2',
  ...Array.from(
    { length: 60 },
    (_, i) => `${GREEN}+${RESET} package-${String(i + 1).padStart(2, '0')}@1.${i % 9}.${i % 4}`,
  ),
  '',
  '60 packages installed [1.84s]',
].join('\n');

export function TerminalLong() {
  return (
    <div {...stylex.props(frame)}>
      <Terminal.Root output={INSTALL} exitCode={0}>
        <Terminal.Trigger>
          <Terminal.Title>bun install</Terminal.Title>
          <Terminal.Status />
        </Terminal.Trigger>
        <Terminal.Actions>
          <Terminal.CopyButton />
        </Terminal.Actions>
        <Terminal.Content maxHeight={200} />
      </Terminal.Root>
    </div>
  );
}
