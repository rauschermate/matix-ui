import type { ComponentProps } from 'react';
import { highlight } from '@/lib/highlight';
import { ComponentPreviewTabs } from './component-preview-tabs';

type ComponentPreviewProps = Omit<ComponentProps<typeof ComponentPreviewTabs>, 'highlighted'>;

export function ComponentPreview({ code, ...props }: ComponentPreviewProps) {
  return (
    <ComponentPreviewTabs
      {...props}
      code={code}
      highlighted={<code dangerouslySetInnerHTML={{ __html: highlight(code, 'tsx') }} />}
    />
  );
}
