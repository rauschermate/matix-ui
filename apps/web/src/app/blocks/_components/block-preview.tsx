'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { CopyButton } from '@/components/copy-button';
import { highlight } from '@/lib/highlight';

interface BlockPreviewProps {
  children: ReactNode;
  code: string;
}

export function BlockPreview({ children, code }: BlockPreviewProps) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const highlighted = useMemo(() => highlight(code, 'tsx'), [code]);

  return (
    <div className="preview-wrapper block-preview-wrapper">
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
        <div className="block-preview-frame">{children}</div>
      ) : (
        <div className="preview-code-wrapper">
          <pre className="preview-code block-preview-code">
            <code dangerouslySetInnerHTML={{ __html: highlighted }} />
          </pre>
          <CopyButton text={code} />
        </div>
      )}
    </div>
  );
}
