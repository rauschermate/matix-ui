import type { ReactNode } from 'react';
import { highlight } from '@/lib/highlight';
import { BlockPreviewTabs } from './block-preview-tabs';

interface BlockPreviewProps {
  children: ReactNode;
  code: string;
}

export function BlockPreview({ children, code }: BlockPreviewProps) {
  return (
    <BlockPreviewTabs
      code={code}
      highlighted={<code dangerouslySetInnerHTML={{ __html: highlight(code, 'tsx') }} />}
    >
      {children}
    </BlockPreviewTabs>
  );
}
