'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { CopyButton } from './copy-button';
import { highlight } from '@/lib/highlight';

interface ComponentPreviewProps {
  children: ReactNode;
  code: string;
}

export function ComponentPreview({ children, code }: ComponentPreviewProps) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const highlighted = useMemo(() => highlight(code, 'tsx'), [code]);

  return (
    <div className="preview-wrapper">
      <div className="preview-tabs">
        <button
          className="preview-tab"
          data-active={tab === 'preview'}
          onClick={() => setTab('preview')}
        >
          Preview
        </button>
        <button
          className="preview-tab"
          data-active={tab === 'code'}
          onClick={() => setTab('code')}
        >
          Code
        </button>
      </div>
      {tab === 'preview' ? (
        <div className="preview-content">{children}</div>
      ) : (
        <div className="preview-code-wrapper">
          <pre className="preview-code">
            <code dangerouslySetInnerHTML={{ __html: highlighted }} />
          </pre>
          <CopyButton text={code} />
        </div>
      )}
    </div>
  );
}
