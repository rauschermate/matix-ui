import * as stylex from '@stylexjs/stylex';
import { Button } from '@matixui/components/button';
import { CopyPageButton } from './copy-page-button';
import { styles } from './doc-header.styles';

interface DocHeaderProps {
  title: string;
  description: string;
  /** Path of the page, for example `/docs/button`. Its Markdown is at the same path plus `.md`. */
  path: string;
  markdown: string;
}

export function DocHeader({ title, description, path, markdown }: DocHeaderProps) {
  return (
    <header className="docs-header">
      <div {...stylex.props(styles.headerRow)}>
        <div>
          <h1 className="docs-title">{title}</h1>
          <p className="docs-description">{description}</p>
        </div>
        <div {...stylex.props(styles.actions)}>
          <CopyPageButton text={markdown} />
          <Button variant="ghost" size="sm" render={<a href={`${path}.md`} />}>
            View as Markdown
          </Button>
        </div>
      </div>
    </header>
  );
}
