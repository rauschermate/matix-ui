export const ShimmerDefaultCode = `import { Shimmer } from '@matixui/components/shimmer';

<Shimmer>Thinking…</Shimmer>`;

export const ShimmerDurationCode = `<Shimmer duration={1200}>Fast pass, 1.2 seconds</Shimmer>
<Shimmer>Default pass, 2 seconds</Shimmer>
<Shimmer duration={3500}>Slow pass, 3.5 seconds</Shimmer>`;

export const ShimmerOnceCode = `const [run, setRun] = useState(0);

<Shimmer key={run} once>
  Answer ready
</Shimmer>
<Button variant="outline" size="xs" onClick={() => setRun((n) => n + 1)}>
  Replay
</Button>`;
