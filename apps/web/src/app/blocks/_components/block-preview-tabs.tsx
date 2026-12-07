'use client';

import type { ReactNode } from 'react';
import { Bot, Check, X } from 'lucide-react';
import { Button } from '@matixui/components/button';
import { Tabs } from '@matixui/components/tabs';
import { CopyButton } from '@/components/copy-button';
import { COPY_MESSAGES, useCopy } from '@/lib/use-copy';

interface BlockPreviewTabsProps {
  children: ReactNode;
  title: string;
  description: string;
  code: string;
  prompt: string;
  /** The highlighted `<code>` element for the Code tab. */
  highlighted: ReactNode;
}

export function BlockPreviewTabs({
  children,
  title,
  description,
  code,
  prompt,
  highlighted,
}: BlockPreviewTabsProps) {
  return (
    <div className="preview-wrapper block-preview-wrapper">
      <Tabs.Root defaultValue="preview">
        <div className="block-toolbar">
          <Tabs.List variant="pill">
            <Tabs.Tab value="preview">Preview</Tabs.Tab>
            <Tabs.Tab value="code">Code</Tabs.Tab>
          </Tabs.List>
          <div className="block-toolbar-text">
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <CopyForAgentButton prompt={prompt} />
        </div>
        <Tabs.Panel value="preview">
          <div className="block-preview-frame">{children}</div>
        </Tabs.Panel>
        <Tabs.Panel value="code">
          <div className="preview-code-wrapper">
            <pre className="preview-code block-preview-code" tabIndex={0}>
              {highlighted}
            </pre>
            <CopyButton text={code} />
          </div>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}

function CopyForAgentButton({ prompt }: { prompt: string }) {
  const { status, copy } = useCopy(prompt);
  const Icon = status === 'copied' ? Check : status === 'failed' ? X : Bot;
  const label =
    status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : 'Copy for Agent';

  return (
    <>
      <Button variant="outline" size="sm" onClick={copy}>
        <Icon size={14} aria-hidden="true" />
        {label}
      </Button>
      <span role="status" className="sr-only">
        {COPY_MESSAGES[status]}
      </span>
    </>
  );
}
