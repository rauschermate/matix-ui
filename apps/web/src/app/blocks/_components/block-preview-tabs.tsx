'use client';

import { useMemo, type ReactNode } from 'react';
import { Tabs } from '@matixui/components/tabs';
import { CopyButton } from '@/components/copy-button';
import { highlight } from '@/lib/highlight';

interface BlockPreviewProps {
  children: ReactNode;
  code: string;
}

export function BlockPreview({ children, code }: BlockPreviewProps) {
  const highlighted = useMemo(() => highlight(code, 'tsx'), [code]);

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
              <code dangerouslySetInnerHTML={{ __html: highlighted }} />
            </pre>
            <CopyButton text={code} />
          </div>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
