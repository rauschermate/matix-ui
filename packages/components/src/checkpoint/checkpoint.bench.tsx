import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Checkpoint } from './checkpoint';

describe('Checkpoint SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a checkpoint to HTML', () => {
        renderToStaticMarkup(
          <Checkpoint.Root>
            <Checkpoint.Icon />
            <Checkpoint.Trigger />
          </Checkpoint.Root>,
        );
      }),
      bench('render a checkpoint with a tooltip and a label to HTML', () => {
        renderToStaticMarkup(
          <Checkpoint.Root>
            <Checkpoint.Icon />
            <Checkpoint.Trigger tooltip="Restores the files to 14:02" />
            <Checkpoint.Label>2 min ago</Checkpoint.Label>
          </Checkpoint.Root>,
        );
      }),
    );
  });
});
