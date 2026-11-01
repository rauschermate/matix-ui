import { Code } from '@matix/components/code';
import { highlight } from '@/lib/highlight';
import { styles } from './code-block.styles';

interface CodeBlockProps {
  children: string;
  lang?: string;
}

export function CodeBlock({ children, lang = 'tsx' }: CodeBlockProps) {
  const html = highlight(children, lang);
  return (
    <Code.Block sx={styles.block}>
      <span dangerouslySetInnerHTML={{ __html: html }} />
    </Code.Block>
  );
}
