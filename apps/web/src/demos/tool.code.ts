export const ToolDefaultCode = `import { Tool } from '@matixui/components/tool';

<Tool.Root state="output-available">
  <Tool.Trigger name="get_weather" />
  <Tool.Content>
    <Tool.Input input={{ city: 'Lisbon', days: 3 }} />
    <Tool.Output output={{ high: 21, low: 14, sky: 'sunny' }} />
  </Tool.Content>
</Tool.Root>`;

export const ToolStatesCode = `const states: ToolState[] = [
  'input-streaming',
  'input-available',
  'approval-requested',
  'output-available',
  'output-error',
  'output-denied',
];

{states.map((state) => (
  <Tool.Root key={state} state={state} defaultOpen={false}>
    <Tool.Trigger name="search_flights" />
    <Tool.Content>
      <Tool.Input input={{ from: 'LIS', to: 'BER' }} />
    </Tool.Content>
  </Tool.Root>
))}`;

export const ToolTitleCode = `<Tool.Root state="output-available">
  <Tool.Trigger name="web_search" title="Searched the web" />
  <Tool.Content>
    <Tool.Input input={{ query: 'train times Lisbon to Porto' }} />
    <Tool.Output output="Found 8 results." />
  </Tool.Content>
</Tool.Root>`;

export const ToolErrorCode = `<Tool.Root state="output-error" defaultOpen>
  <Tool.Trigger name="get_weather" />
  <Tool.Content>
    <Tool.Input input={{ city: 'Atlantis' }} />
    <Tool.Output errorText="No city with this name." />
  </Tool.Content>
</Tool.Root>`;

export const ToolCustomOutputCode = `<Tool.Root state="output-available" defaultOpen>
  <Tool.Trigger name="get_forecast" />
  <Tool.Content>
    <Tool.Input input={{ city: 'Lisbon', days: 3 }} />
    <Tool.Output>
      <Card>
        <Card.Body>
          {forecast.map((row) => (
            <div key={row.day}>
              <span>{row.day}</span>
              <span>{row.high}° / {row.low}°</span>
              <Badge variant={row.sky === 'Rain' ? 'info' : 'warning'} size="sm">
                {row.sky}
              </Badge>
            </div>
          ))}
        </Card.Body>
      </Card>
    </Tool.Output>
  </Tool.Content>
</Tool.Root>`;

export const ToolLiveCode = `const run = [
  { state: 'input-streaming', input: { from: 'LIS' }, ms: 1200 },
  { state: 'input-streaming', input: { from: 'LIS', to: 'BER' }, ms: 1000 },
  { state: 'input-available', input: { from: 'LIS', to: 'BER', date: '2026-12-20' }, ms: 1800 },
  { state: 'output-available', input: { … }, output: { flights: [ … ] }, ms: 0 },
];

const [step, setStep] = useState(0);
const current = run[step];

useEffect(() => {
  if (current.ms === 0) return;
  const timer = setTimeout(() => setStep((s) => s + 1), current.ms);
  return () => clearTimeout(timer);
}, [current]);

<Tool.Root state={current.state} defaultOpen>
  <Tool.Trigger name="search_flights" />
  <Tool.Content>
    <Tool.Input input={current.input} />
    <Tool.Output output={current.output} />
  </Tool.Content>
</Tool.Root>`;

export const ToolApprovalCode = `import { Tool, type ToolState } from '@matixui/components/tool';
import { Confirmation, type ConfirmationState } from '@matixui/components/confirmation';

const [state, setState] = useState<ToolState>('approval-requested');
const [decision, setDecision] = useState<ConfirmationState>('approval-requested');

// Your agent runs the tool after the approval. Here a timer stands in for it.
useEffect(() => {
  if (state !== 'input-available') return;
  const timer = setTimeout(() => setState('output-available'), 1500);
  return () => clearTimeout(timer);
}, [state]);

function decide(approved: boolean) {
  setDecision(approved ? 'approved' : 'denied');
  setState(approved ? 'input-available' : 'output-denied');
}

<Tool.Root state={state}>
  <Tool.Trigger name="delete_files" />
  <Tool.Content>
    <Tool.Input input={{ paths: ['build/', 'dist/', '.cache/'] }} />
    <Confirmation.Root state={decision}>
      <Confirmation.Title>Delete 3 folders?</Confirmation.Title>
      <Confirmation.Request>
        The agent wants to remove the build output. You cannot undo this.
      </Confirmation.Request>
      <Confirmation.Accepted>You approved this.</Confirmation.Accepted>
      <Confirmation.Rejected>You denied this. The agent did not delete anything.</Confirmation.Rejected>
      <Confirmation.Actions>
        <Confirmation.Action onClick={() => decide(false)}>Deny</Confirmation.Action>
        <Confirmation.Action variant="solid" onClick={() => decide(true)}>
          Approve
        </Confirmation.Action>
      </Confirmation.Actions>
    </Confirmation.Root>
    <Tool.Output output={state === 'output-available' ? { deleted: 3 } : undefined} />
  </Tool.Content>
</Tool.Root>`;
