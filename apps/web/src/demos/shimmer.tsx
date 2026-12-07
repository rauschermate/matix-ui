'use client';

import { useState } from 'react';
import { Shimmer } from '@matixui/components/shimmer';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function ShimmerDefault() {
  return <Shimmer>Thinking…</Shimmer>;
}

export function ShimmerDuration() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap2)}>
      <Shimmer duration={1200}>Fast pass, 1.2 seconds</Shimmer>
      <Shimmer>Default pass, 2 seconds</Shimmer>
      <Shimmer duration={3500}>Slow pass, 3.5 seconds</Shimmer>
    </div>
  );
}

export function ShimmerOnce() {
  const [run, setRun] = useState(0);
  return (
    <div {...stylex.props(layout.flex, layout.gap3, layout.items_center)}>
      <Shimmer key={run} once>
        Answer ready
      </Shimmer>
      <Button variant="outline" size="xs" onClick={() => setRun((n) => n + 1)}>
        Replay
      </Button>
    </div>
  );
}
