'use client';

import type { ReactNode } from 'react';
import { Tabs } from '@matixui/components/tabs';
import { CopyButton } from '@/components/copy-button';

interface BlockPreviewTabsProps {
  children: ReactNode;
  code: string;
  /** The highlighted `<code>` element for the Code tab. */
  highlighted: ReactNode;
}

export function BlockPreviewTabs({ children, code, highlighted }: BlockPreviewTabsProps) {
  return (
    <div className="preview-wrapper block-preview-wrapper">
      <Tabs.Root defaultValue="preview">
        <Tabs.List>
          <Tabs.Tab value="preview">Preview</Tabs.Tab>
          <Tabs.Tab value="code">Code</Tabs.Tab>
        </Tabs.List>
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
