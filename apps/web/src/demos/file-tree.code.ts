export const FileTreeDefaultCode = `import { FileTree } from '@matixui/components/file-tree';
import { Badge } from '@matixui/components/badge';
import { VisuallyHidden } from '@matixui/components/visually-hidden';

function Change({ kind, variant, label }) {
  return (
    <FileTree.Actions>
      <Badge variant={variant} size="sm">
        <span aria-hidden="true">{kind}</span>
        <VisuallyHidden>{label}</VisuallyHidden>
      </Badge>
    </FileTree.Actions>
  );
}

<FileTree.Root
  aria-label="Changed files"
  defaultExpanded={['src', 'src/components']}
  defaultSelectedPath="src/components/button.tsx"
>
  <FileTree.Folder path="src">
    <FileTree.Folder path="src/components">
      <FileTree.File path="src/components/button.tsx">
        <Change kind="M" variant="warning" label="modified" />
      </FileTree.File>
      <FileTree.File path="src/components/tooltip.tsx">
        <Change kind="A" variant="success" label="added" />
      </FileTree.File>
      <FileTree.File path="src/components/legacy-popover.tsx">
        <Change kind="D" variant="destructive" label="deleted" />
      </FileTree.File>
    </FileTree.Folder>
    <FileTree.Folder path="src/lib">
      <FileTree.File path="src/lib/format.ts" />
    </FileTree.Folder>
    <FileTree.File path="src/app.tsx">
      <Change kind="M" variant="warning" label="modified" />
    </FileTree.File>
  </FileTree.Folder>
  <FileTree.File path="package.json">
    <Change kind="M" variant="warning" label="modified" />
  </FileTree.File>
  <FileTree.File path="README.md" />
</FileTree.Root>`;

export const FileTreeControlledCode = `const [expanded, setExpanded] = useState<string[]>(['app']);
const [selected, setSelected] = useState<string | null>(null);

<Button variant="outline" size="xs" onClick={() => setExpanded(['app', 'app/api', 'app/api/users'])}>
  Expand all
</Button>
<Button variant="outline" size="xs" onClick={() => setExpanded([])}>
  Collapse all
</Button>

<FileTree.Root
  aria-label="Project"
  expanded={expanded}
  onExpandedChange={setExpanded}
  selectedPath={selected}
  onSelect={setSelected}
>
  <FileTree.Folder path="app">
    <FileTree.Folder path="app/api">
      <FileTree.Folder path="app/api/users">
        <FileTree.File path="app/api/users/route.ts">
          <FileTree.Actions>
            <span {...stylex.props(styles.added)}>+12</span>
            <span {...stylex.props(styles.removed)}>−3</span>
          </FileTree.Actions>
        </FileTree.File>
      </FileTree.Folder>
    </FileTree.Folder>
    <FileTree.File path="app/layout.tsx" />
    <FileTree.File path="app/page.tsx" />
  </FileTree.Folder>
</FileTree.Root>

<output>Selected: {selected ?? 'none'}</output>`;

export const FileTreeWithCodeCode = `const [path, setPath] = useState('src/server.ts');

<FileTree.Root aria-label="Files" defaultExpanded={['src']} selectedPath={path} onSelect={setPath}>
  <FileTree.Folder path="src">
    <FileTree.File path="src/server.ts" />
    <FileTree.File path="src/routes.ts" />
  </FileTree.Folder>
  <FileTree.File path="package.json" />
</FileTree.Root>

<CodeBlock.Root>
  <CodeBlock.Header>
    <CodeBlock.Title>{path}</CodeBlock.Title>
    <CodeBlock.Actions>
      <CodeBlock.CopyButton />
    </CodeBlock.Actions>
  </CodeBlock.Header>
  <CodeBlock.Content lineNumbers aria-label={path}>
    {sources[path]}
  </CodeBlock.Content>
</CodeBlock.Root>`;

export const FileTreeRtlCode = `<div dir="rtl">
  <FileTree.Root aria-label="קבצים" defaultExpanded={['docs']}>
    <FileTree.Folder path="docs" name="מסמכים">
      <FileTree.File path="docs/intro.md" name="מבוא" />
      <FileTree.File path="docs/setup.md" name="התקנה" />
    </FileTree.Folder>
    <FileTree.File path="README.md" />
  </FileTree.Root>
</div>`;
