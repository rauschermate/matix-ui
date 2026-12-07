import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { InlineCitation } from './inline-citation';

const SOURCES = [
  'https://www.noaa.gov/gulf-stream',
  'https://en.wikipedia.org/wiki/Gulf_Stream',
  'https://example.com/ocean',
];

describe('InlineCitation SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render a paragraph with three citations to HTML', () => {
      renderToStaticMarkup(
        <p>
          {SOURCES.map((href) => (
            <InlineCitation.Root key={href}>
              <InlineCitation.Text>The current moves warm water north.</InlineCitation.Text>
              <InlineCitation.Trigger sources={SOURCES} />
              <InlineCitation.Card>
                <InlineCitation.Source href={href} title="The Gulf Stream">
                  A strong ocean current.
                </InlineCitation.Source>
              </InlineCitation.Card>
            </InlineCitation.Root>
          ))}
        </p>,
      );
    }).run();
  });
});
