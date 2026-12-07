import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Confirmation, type ConfirmationState } from './confirmation';

function Request({ state }: { state: ConfirmationState }) {
  return (
    <Confirmation.Root state={state}>
      <Confirmation.Title>Delete 3 files?</Confirmation.Title>
      <Confirmation.Request>The agent wants to delete the old build.</Confirmation.Request>
      <Confirmation.Accepted>You approved this.</Confirmation.Accepted>
      <Confirmation.Rejected>You denied this.</Confirmation.Rejected>
      <Confirmation.Actions>
        <Confirmation.Action>Deny</Confirmation.Action>
        <Confirmation.Action variant="solid">Approve</Confirmation.Action>
      </Confirmation.Actions>
    </Confirmation.Root>
  );
}

describe('Confirmation SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render an approval request to HTML', () => {
        renderToStaticMarkup(<Request state="approval-requested" />);
      }),
      bench('render an approved confirmation to HTML', () => {
        renderToStaticMarkup(<Request state="approved" />);
      }),
    );
  });
});
