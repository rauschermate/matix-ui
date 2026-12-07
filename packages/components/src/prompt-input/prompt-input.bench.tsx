import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { PromptInput } from './prompt-input';

const files = Array.from({ length: 8 }, (_, i) => `report-${i + 1}.pdf`);

describe('PromptInput SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders a PromptInput with a textarea and a submit button', () => {
        renderToString(
          <PromptInput.Root>
            <PromptInput.Textarea placeholder="Ask anything" />
            <PromptInput.Toolbar>
              <PromptInput.Submit />
            </PromptInput.Toolbar>
          </PromptInput.Root>,
        );
      }),
      bench('renders a PromptInput with 8 attachments and tools', () => {
        renderToString(
          <PromptInput.Root status="streaming">
            <PromptInput.Attachments>
              {files.map((name) => (
                <PromptInput.Attachment key={name} name={name} onRemove={() => {}} />
              ))}
            </PromptInput.Attachments>
            <PromptInput.Textarea placeholder="Ask anything" />
            <PromptInput.Toolbar>
              <PromptInput.Tools>
                <PromptInput.AttachButton />
              </PromptInput.Tools>
              <PromptInput.Submit />
            </PromptInput.Toolbar>
          </PromptInput.Root>,
        );
      }),
    );
  });
});
