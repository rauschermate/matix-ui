import { Code } from '@matixui/components/code';
import { highlight } from '@/lib/highlight';
import { styles } from './code-block.styles';

interface CodeBlockProps {
  children: string;
  lang?: string;
}

export function CodeBlock({ children, lang = 'tsx' }: CodeBlockProps) {
  const html = highlight(children, lang);
  return (
    <Code.Block sx={styles.block} tabIndex={0}>
      <span dangerouslySetInnerHTML={{ __html: html }} />
    </Code.Block>
  );
}
