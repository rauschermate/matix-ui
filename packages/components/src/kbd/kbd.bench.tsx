import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Kbd } from './kbd';

describe('Kbd SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders single Kbd', () => {
        renderToString(<Kbd>⌘</Kbd>);
      }),
      bench('renders Kbd.Group chord', () => {
        renderToString(<Kbd.Group keys={['⌘', 'Shift', 'P']} />);
      }),
      bench('renders 10 Kbd elements', () => {
        renderToString(
          <>
            {['⌘', 'Ctrl', 'Alt', 'Shift', 'Enter', 'Escape', 'Tab', '↑', '↓', 'K'].map((k) => (
              <Kbd key={k}>{k}</Kbd>
            ))}
          </>,
        );
      }),
    );
  });
});
