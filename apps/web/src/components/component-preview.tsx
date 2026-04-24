'use client';

import { useMemo, type ReactNode } from 'react';
import { Tabs } from '@matix/components/tabs';
import { CopyButton } from './copy-button';
import { highlight } from '@/lib/highlight';

interface ComponentPreviewProps {
  children: ReactNode;
  code: string;
}

export function ComponentPreview({ children, code }: ComponentPreviewProps) {
  const highlighted = useMemo(() => highlight(code, 'tsx'), [code]);

  return (
    <div className="preview-wrapper">
      <Tabs.Root defaultValue="preview">
        <Tabs.List>
          <Tabs.Tab value="preview">Preview</Tabs.Tab>
          <Tabs.Tab value="code">Code</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="preview">
          <div className="preview-content">{children}</div>
        </Tabs.Panel>
        <Tabs.Panel value="code">
          <div className="preview-code-wrapper">
            <pre className="preview-code">
              <code dangerouslySetInnerHTML={{ __html: highlighted }} />
            </pre>
            <CopyButton text={code} />
          </div>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
