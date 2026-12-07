'use client';

import { useEffect, useState } from 'react';
import { Brain } from 'lucide-react';
import { Reasoning } from '@matixui/components/reasoning';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;

const THOUGHT = `The reader asks if the Gulf Stream is slowing down.

Two kinds of evidence exist. Direct measurements across the Atlantic started in 2004. Older records come from ocean sediments and from sea surface temperatures.

The direct record is short, so a trend is hard to separate from natural swings. The older records point to a slowdown, but they measure the current only in an indirect way.

I give the short answer first, then I name the uncertainty.`;

const LONG_THOUGHT = Array.from({ length: 3 }, () => THOUGHT).join('\n\n');

// Words with their trailing space, so a join gives back the text.
const tokens = (text: string) => text.match(/\S+\s*/g) ?? [];

function useScriptedStream(text: string, interval = 55) {
  const words = tokens(text);
  const [shown, setShown] = useState(words.length);
  const [streaming, setStreaming] = useState(false);
  const [duration, setDuration] = useState<number | undefined>(4);

  useEffect(() => {
    if (!streaming) return;
    const started = Date.now();
    let count = 0;
    const timer = setInterval(() => {
      count += 1;
      setShown(count);
      if (count >= words.length) {
        clearInterval(timer);
        setStreaming(false);
        setDuration((Date.now() - started) / 1000);
      }
    }, interval);
    return () => clearInterval(timer);
  }, [streaming, words.length, interval]);

  const start = () => {
    setShown(0);
    setDuration(undefined);
    setStreaming(true);
  };

  return { text: words.slice(0, shown).join(''), streaming, duration, start };
}

function RunButton({ streaming, onClick }: { streaming: boolean; onClick: () => void }) {
  return (
    <div>
      <Button variant="outline" size="xs" onClick={onClick} disabled={streaming}>
        {streaming ? 'Streaming…' : 'Ask again'}
      </Button>
    </div>
  );
}

export function ReasoningDefault() {
  const stream = useScriptedStream(THOUGHT);
  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap4)}>
      <Reasoning.Root streaming={stream.streaming} duration={stream.duration}>
        <Reasoning.Trigger />
        <Reasoning.Content>{stream.text}</Reasoning.Content>
      </Reasoning.Root>
      <RunButton streaming={stream.streaming} onClick={stream.start} />
    </div>
  );
}

export function ReasoningDuration() {
  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap3)}>
      <Reasoning.Root streaming>
        <Reasoning.Trigger />
      </Reasoning.Root>
      <Reasoning.Root duration={8}>
        <Reasoning.Trigger />
      </Reasoning.Root>
      <Reasoning.Root duration={95}>
        <Reasoning.Trigger />
      </Reasoning.Root>
      <Reasoning.Root>
        <Reasoning.Trigger />
      </Reasoning.Root>
    </div>
  );
}

export function ReasoningMaxHeight() {
  const stream = useScriptedStream(LONG_THOUGHT, 25);
  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap4)}>
      <Reasoning.Root streaming={stream.streaming} duration={stream.duration}>
        <Reasoning.Trigger />
        <Reasoning.Content maxHeight={160}>{stream.text}</Reasoning.Content>
      </Reasoning.Root>
      <RunButton streaming={stream.streaming} onClick={stream.start} />
    </div>
  );
}

export function ReasoningLabels() {
  return (
    <div {...stylex.props(frame)}>
      <Reasoning.Root duration={12}>
        <Reasoning.Trigger
          icon={<Brain size="1em" />}
          labels={{
            thinking: 'Denkt nach',
            thought: 'Nachgedacht',
            thoughtFor: (seconds) => `${Math.round(seconds)} Sekunden nachgedacht`,
          }}
        />
        <Reasoning.Content>{THOUGHT}</Reasoning.Content>
      </Reasoning.Root>
    </div>
  );
}
