export const ConfirmationDefaultCode = `import { useState } from 'react';
import { Confirmation, type ConfirmationState } from '@matixui/components/confirmation';

export function DeleteRequest() {
  const [state, setState] = useState<ConfirmationState>('approval-requested');

  return (
    <Confirmation.Root state={state}>
      <Confirmation.Title>Delete 3 files?</Confirmation.Title>
      <Confirmation.Request>The agent wants to remove the old build folder.</Confirmation.Request>
      <Confirmation.Accepted>You approved this.</Confirmation.Accepted>
      <Confirmation.Rejected>You denied this.</Confirmation.Rejected>
      <Confirmation.Actions>
        <Confirmation.Action onClick={() => setState('denied')}>Deny</Confirmation.Action>
        <Confirmation.Action variant="solid" onClick={() => setState('approved')}>
          Approve
        </Confirmation.Action>
      </Confirmation.Actions>
    </Confirmation.Root>
  );
}`;
