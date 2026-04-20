import type { CSSProperties } from 'react';
import { highlight } from '@/lib/highlight';

interface CodeBlockProps {
  children: string;
  lang?: string;
  className?: string;
  style?: CSSProperties;
}

export function CodeBlock({ children, lang = 'tsx', className = 'md-pre', style }: CodeBlockProps) {
  const html = highlight(children, lang);
  return (
    <pre className={className} style={style}>
      <code dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  );
}
