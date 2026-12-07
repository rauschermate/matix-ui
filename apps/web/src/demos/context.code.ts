export const ContextDefaultCode = `import { Context } from '@matixui/components/context';

<Context.Root usedTokens={16_400} maxTokens={200_000}>
  <Context.Trigger />
  <Context.Content>
    <Context.Header />
    <Context.Body>
      <Context.Usage label="Input" tokens={12_792} cost={0.0384} />
      <Context.Usage label="Output" tokens={1_968} cost={0.0295} />
      <Context.Usage label="Reasoning" tokens={1_640} cost={0.0246} />
      <Context.Usage label="Cache" tokens={7_675} />
    </Context.Body>
    <Context.Footer>
      <span>Total cost</span>
      <span>$0.09</span>
    </Context.Footer>
  </Context.Content>
</Context.Root>`;

export const ContextLevelsCode = `<Context.Root usedTokens={16_400} maxTokens={200_000}>…</Context.Root>
<Context.Root usedTokens={170_000} maxTokens={200_000}>…</Context.Root>
<Context.Root usedTokens={208_000} maxTokens={200_000}>…</Context.Root>`;

export const ContextToolbarCode = `import { Context } from '@matixui/components/context';
import { PromptInput } from '@matixui/components/prompt-input';

<PromptInput.Root onSubmit={send}>
  <PromptInput.Textarea placeholder="Ask anything" />
  <PromptInput.Toolbar>
    <PromptInput.Tools>
      <PromptInput.AttachButton />
      <Context.Root usedTokens={58_300} maxTokens={200_000}>
        <Context.Trigger />
        <Context.Content>
          <Context.Header />
          <Context.Body>…</Context.Body>
        </Context.Content>
      </Context.Root>
    </PromptInput.Tools>
    <PromptInput.Submit />
  </PromptInput.Toolbar>
</PromptInput.Root>`;
