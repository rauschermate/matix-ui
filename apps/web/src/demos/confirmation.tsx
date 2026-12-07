'use client';

import { useState } from 'react';
import { Confirmation, type ConfirmationState } from '@matixui/components/confirmation';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function ConfirmationDefault() {
  const [state, setState] = useState<ConfirmationState>('approval-requested');

  return (
    <div {...stylex.props(layout.wFull, layout.maxW400, layout.flex, layout.col, layout.gap4)}>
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
      <div>
        <Button
          variant="outline"
          size="xs"
          onClick={() => setState('approval-requested')}
          disabled={state === 'approval-requested'}
        >
          Ask again
        </Button>
      </div>
    </div>
  );
}
