import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Tool } from './tool';

const input = { city: 'Lisbon', days: 3, units: 'metric' };
const output = { forecast: [21, 23, 19].map((high, day) => ({ day, high, rain: day === 2 })) };

describe('Tool SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed tool to HTML', () => {
        renderToStaticMarkup(
          <Tool.Root state="output-available">
            <Tool.Trigger name="get_weather" />
            <Tool.Content>
              <Tool.Input input={input} />
              <Tool.Output output={output} />
            </Tool.Content>
          </Tool.Root>,
        );
      }),
      bench('render an open tool with input and output to HTML', () => {
        renderToStaticMarkup(
          <Tool.Root state="output-available" defaultOpen>
            <Tool.Trigger name="get_weather" />
            <Tool.Content>
              <Tool.Input input={input} />
              <Tool.Output output={output} />
            </Tool.Content>
          </Tool.Root>,
        );
      }),
    );
  });
});
