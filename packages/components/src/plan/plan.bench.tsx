import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Plan } from './plan';

describe('Plan SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a streaming plan header to HTML', () => {
        renderToStaticMarkup(
          <Plan.Root streaming defaultOpen={false}>
            <Plan.Header>
              <Plan.Title>Move the app to the new router</Plan.Title>
              <Plan.Description>Planning the steps</Plan.Description>
              <Plan.Trigger />
            </Plan.Header>
          </Plan.Root>,
        );
      }),
      bench('render a plan in progress with actions to HTML', () => {
        renderToStaticMarkup(
          <Plan.Root completed={2} total={4}>
            <Plan.Header>
              <Plan.Title>Move the app to the new router</Plan.Title>
              <Plan.Description>Four steps, about ten minutes.</Plan.Description>
              <Plan.Trigger />
            </Plan.Header>
            <Plan.Content>
              <Plan.Step status="done" label="Read the routes" />
              <Plan.Step status="done" label="Move the layouts" />
              <Plan.Step status="running" label="Update the links" />
              <Plan.Step status="pending" label="Run the tests" />
            </Plan.Content>
            <Plan.Footer>
              <Plan.Action variant="outline">Edit plan</Plan.Action>
              <Plan.Action>Start</Plan.Action>
            </Plan.Footer>
          </Plan.Root>,
        );
      }),
    );
  });
});
