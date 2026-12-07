'use client';

import { useState } from 'react';
import { Checkpoint } from '@matixui/components/checkpoint';
import { Message } from '@matixui/components/message';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const thread = [layout.flex, layout.col, layout.gap4, layout.wFull, layout.maxW600] as const;

export function CheckpointDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW600)}>
      <Checkpoint.Root>
        <Checkpoint.Icon />
        <Checkpoint.Trigger />
      </Checkpoint.Root>
    </div>
  );
}

export function CheckpointThread() {
  const [restored, setRestored] = useState(false);

  return (
    <div {...stylex.props(thread)}>
      <Message.Root from="user">
        <Message.Content>Add a dark mode toggle to the settings page.</Message.Content>
      </Message.Root>
      <Message.Root from="assistant">
        <Message.Content>
          <p>
            I added a <code>ThemeToggle</code> to <code>settings/page.tsx</code> and saved the
            choice in local storage.
          </p>
        </Message.Content>
      </Message.Root>
      <Checkpoint.Root>
        <Checkpoint.Icon />
        <Checkpoint.Trigger
          tooltip="Restores the files and the thread to this point"
          onClick={() => setRestored(true)}
        />
        <Checkpoint.Label>2 min ago</Checkpoint.Label>
      </Checkpoint.Root>
      {restored ? (
        <div>
          <Button variant="outline" size="xs" onClick={() => setRestored(false)}>
            Reset demo
          </Button>
        </div>
      ) : (
        <>
          <Message.Root from="user">
            <Message.Content>Now move the toggle into the header.</Message.Content>
          </Message.Root>
          <Message.Root from="assistant">
            <Message.Content>
              <p>
                Done. The toggle sits in <code>header.tsx</code>, and the settings page no longer
                shows it.
              </p>
            </Message.Content>
          </Message.Root>
        </>
      )}
    </div>
  );
}
