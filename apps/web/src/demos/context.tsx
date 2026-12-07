'use client';

import { Context } from '@matixui/components/context';
import { PromptInput } from '@matixui/components/prompt-input';
import * as stylex from '@stylexjs/stylex';
import { styles } from './ai-citation.styles';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function Usage({ used, max, locale }: { used: number; max: number; locale?: string }) {
  const input = Math.round(used * 0.78);
  const output = Math.round(used * 0.12);
  const reasoning = used - input - output;
  const cost = input * 0.000003 + (output + reasoning) * 0.000015;
  return (
    <Context.Root usedTokens={used} maxTokens={max} locale={locale}>
      <Context.Trigger />
      <Context.Content>
        <Context.Header />
        <Context.Body>
          <Context.Usage label="Input" tokens={input} cost={input * 0.000003} />
          <Context.Usage label="Output" tokens={output} cost={output * 0.000015} />
          <Context.Usage label="Reasoning" tokens={reasoning} cost={reasoning * 0.000015} />
          <Context.Usage label="Cache" tokens={Math.round(input * 0.6)} />
        </Context.Body>
        <Context.Footer>
          <span>Total cost</span>
          <span>{usd.format(cost)}</span>
        </Context.Footer>
      </Context.Content>
    </Context.Root>
  );
}

export function ContextDefault() {
  return <Usage used={16_400} max={200_000} />;
}

export function ContextLevels() {
  return (
    <div {...stylex.props(styles.row)}>
      <Usage used={16_400} max={200_000} />
      <Usage used={170_000} max={200_000} />
      <Usage used={208_000} max={200_000} />
    </div>
  );
}

export function ContextToolbar() {
  return (
    <div {...stylex.props(styles.frame)}>
      <PromptInput.Root onSubmit={(_message, event) => event.currentTarget.reset()}>
        <PromptInput.Textarea placeholder="Ask anything" />
        <PromptInput.Toolbar>
          <PromptInput.Tools>
            <PromptInput.AttachButton />
            <Usage used={58_300} max={200_000} />
          </PromptInput.Tools>
          <PromptInput.Submit />
        </PromptInput.Toolbar>
      </PromptInput.Root>
    </div>
  );
}
