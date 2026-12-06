import type { ReactNode } from 'react';
import { highlight } from '@/lib/highlight';
import { BlockPreviewTabs } from './block-preview-tabs';

interface BlockPreviewProps {
  children: ReactNode;
  title: string;
  description: string;
  code: string;
  /** The text that "Copy for Agent" puts on the clipboard. */
  prompt: string;
}

export function BlockPreview({ children, code, ...props }: BlockPreviewProps) {
  return (
    <BlockPreviewTabs
      {...props}
      code={code}
      highlighted={<code dangerouslySetInnerHTML={{ __html: highlight(code, 'tsx') }} />}
    >
      {children}
    </BlockPreviewTabs>
  );
}
