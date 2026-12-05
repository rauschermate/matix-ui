'use client';

import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { Card } from '@matixui/components/card';
import { Tabs } from '@matixui/components/tabs';
import { CopyButton } from './copy-button';
import { highlight } from '@/lib/highlight';

interface ComponentPreviewProps {
  children: ReactNode;
  code: string;
  /** Extra class applied to the preview area, e.g. for page-specific sizing. */
  previewClassName?: string;
  /** Overrides merged onto the default preview area style (centered, 200px min-height). */
  previewStyle?: CSSProperties;
}

const defaultPreviewStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 200,
  padding: '40px 24px',
};

export function ComponentPreview({
  children,
  code,
  previewClassName,
  previewStyle,
}: ComponentPreviewProps) {
  const highlighted = useMemo(() => highlight(code, 'tsx'), [code]);

  return (
    <div className="preview-wrapper">
      <Tabs.Root defaultValue="preview">
        <Tabs.List>
          <Tabs.Tab value="preview">Preview</Tabs.Tab>
          <Tabs.Tab value="code">Code</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="preview">
          <Card>
            <div className={previewClassName} style={{ ...defaultPreviewStyle, ...previewStyle }}>
              {children}
            </div>
          </Card>
        </Tabs.Panel>
        <Tabs.Panel value="code">
          <Card>
            <div style={{ position: 'relative' }}>
              <pre className="preview-code" tabIndex={0}>
                <code dangerouslySetInnerHTML={{ __html: highlighted }} />
              </pre>
              <CopyButton text={code} />
            </div>
          </Card>
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
