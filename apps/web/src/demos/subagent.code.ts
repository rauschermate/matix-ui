export const SubagentDefaultCode = `import { Subagent } from '@matixui/components/subagent';

<Subagent.Root status="done" defaultOpen>
  <Subagent.Trigger name="Research agent" model="small" duration={14000} />
  <Subagent.Content>
    <Subagent.Instructions>
      Find the three most cited papers on tide prediction since 2020. …
    </Subagent.Instructions>
    <Subagent.Tools>
      <Subagent.Tool name="web_search" status="done">tide prediction papers 2020</Subagent.Tool>
      <Subagent.Tool name="read_page" status="done">scholar.example.org/tides</Subagent.Tool>
      …
    </Subagent.Tools>
    <Subagent.Output output={result} />
  </Subagent.Content>
</Subagent.Root>`;

export const SubagentLiveCode = `<Subagent.Root status={status} defaultOpen>
  <Subagent.Trigger
    name="Research agent"
    model="small"
    duration={finished ? 6000 : undefined}
  />
  <Subagent.Content>
    <Subagent.Instructions>{task}</Subagent.Instructions>
    <Subagent.Tools>
      {calls.map((call) => (
        <Subagent.Tool key={call.id} name={call.name} status={call.status}>
          {call.detail}
        </Subagent.Tool>
      ))}
    </Subagent.Tools>
    {finished && <Subagent.Output output={result} />}
  </Subagent.Content>
</Subagent.Root>`;

export const SubagentWithToolsCode = `<Subagent.Tools>
  <Subagent.Tool name="grep" status="done">12 matches</Subagent.Tool>
  <Tool.Root state="output-available" role="listitem">
    <Tool.Trigger name="edit_file" />
    <Tool.Content>
      <Tool.Input input={{ path: 'src/badge.tsx', find: 'color', replace: 'tone' }} />
      <Tool.Output output="1 file changed" />
    </Tool.Content>
  </Tool.Root>
  <Subagent.Tool name="run_tests" status="running" />
</Subagent.Tools>`;

export const SubagentErrorCode = `<Subagent.Root status="error" defaultOpen>
  <Subagent.Trigger name="Research agent" duration={30000} />
  <Subagent.Content>
    <Subagent.Tools>
      <Subagent.Tool name="web_search" status="error">
        The search service did not answer.
      </Subagent.Tool>
    </Subagent.Tools>
    <Subagent.Output errorText="The agent could not reach the web." />
  </Subagent.Content>
</Subagent.Root>`;
