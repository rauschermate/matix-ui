'use client';

import { useState } from 'react';
import { FileTree } from '@matixui/components/file-tree';
import { CodeBlock } from '@matixui/components/code-block';
import { Badge } from '@matixui/components/badge';
import { Button } from '@matixui/components/button';
import { VisuallyHidden } from '@matixui/components/visually-hidden';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { demo } from './file-tree.styles';

const frame = [layout.wFull, layout.maxW320] as const;

const CHANGES = {
  M: { variant: 'warning', label: 'modified' },
  A: { variant: 'success', label: 'added' },
  D: { variant: 'destructive', label: 'deleted' },
} as const;

function Change({ kind }: { kind: keyof typeof CHANGES }) {
  const { variant, label } = CHANGES[kind];
  return (
    <FileTree.Actions>
      <Badge variant={variant} size="sm">
        <span aria-hidden="true">{kind}</span>
        <VisuallyHidden>{label}</VisuallyHidden>
      </Badge>
    </FileTree.Actions>
  );
}

export function FileTreeDefault() {
  return (
    <div {...stylex.props(frame, demo.panel)}>
      <FileTree.Root
        aria-label="Changed files"
        defaultExpanded={['src', 'src/components']}
        defaultSelectedPath="src/components/button.tsx"
      >
        <FileTree.Folder path="src">
          <FileTree.Folder path="src/components">
            <FileTree.File path="src/components/button.tsx">
              <Change kind="M" />
            </FileTree.File>
            <FileTree.File path="src/components/tooltip.tsx">
              <Change kind="A" />
            </FileTree.File>
            <FileTree.File path="src/components/legacy-popover.tsx">
              <Change kind="D" />
            </FileTree.File>
          </FileTree.Folder>
          <FileTree.Folder path="src/lib">
            <FileTree.File path="src/lib/format.ts" />
          </FileTree.Folder>
          <FileTree.File path="src/app.tsx">
            <Change kind="M" />
          </FileTree.File>
        </FileTree.Folder>
        <FileTree.File path="package.json">
          <Change kind="M" />
        </FileTree.File>
        <FileTree.File path="README.md" />
      </FileTree.Root>
    </div>
  );
}

const FOLDERS = ['app', 'app/api', 'app/api/users'];

export function FileTreeControlled() {
  const [expanded, setExpanded] = useState<string[]>(['app']);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap3)}>
      <div {...stylex.props(layout.flex, layout.gap2)}>
        <Button variant="outline" size="xs" onClick={() => setExpanded(FOLDERS)}>
          Expand all
        </Button>
        <Button variant="outline" size="xs" onClick={() => setExpanded([])}>
          Collapse all
        </Button>
      </div>
      <div {...stylex.props(demo.panel)}>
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
                    <span {...stylex.props(demo.added)}>+12</span>
                    <span {...stylex.props(demo.removed)}>−3</span>
                  </FileTree.Actions>
                </FileTree.File>
              </FileTree.Folder>
            </FileTree.Folder>
            <FileTree.File path="app/layout.tsx" />
            <FileTree.File path="app/page.tsx" />
          </FileTree.Folder>
        </FileTree.Root>
      </div>
      <output {...stylex.props(demo.status)}>Selected: {selected ?? 'none'}</output>
    </div>
  );
}

const SOURCES: Record<string, string> = {
  'src/server.ts': `import { createServer } from 'node:http';
import { handle } from './routes';

createServer(handle).listen(8080);`,
  'src/routes.ts': `export function handle(req, res) {
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end('ok');
}`,
  'package.json': `{
  "name": "tiny-server",
  "type": "module",
  "scripts": { "start": "node src/server.ts" }
}`,
};

export function FileTreeWithCode() {
  const [path, setPath] = useState('src/server.ts');

  return (
    <div {...stylex.props(demo.split)}>
      <div {...stylex.props(demo.panel)}>
        <FileTree.Root
          aria-label="Files"
          defaultExpanded={['src']}
          selectedPath={path}
          onSelect={setPath}
        >
          <FileTree.Folder path="src">
            <FileTree.File path="src/server.ts" />
            <FileTree.File path="src/routes.ts" />
          </FileTree.Folder>
          <FileTree.File path="package.json" />
        </FileTree.Root>
      </div>
      <CodeBlock.Root>
        <CodeBlock.Header>
          <CodeBlock.Title>{path}</CodeBlock.Title>
          <CodeBlock.Actions>
            <CodeBlock.CopyButton />
          </CodeBlock.Actions>
        </CodeBlock.Header>
        <CodeBlock.Content lineNumbers aria-label={path}>
          {SOURCES[path]}
        </CodeBlock.Content>
      </CodeBlock.Root>
    </div>
  );
}

export function FileTreeRtl() {
  return (
    <div dir="rtl" {...stylex.props(frame, demo.panel)}>
      <FileTree.Root aria-label="קבצים" defaultExpanded={['docs']}>
        <FileTree.Folder path="docs" name="מסמכים">
          <FileTree.File path="docs/intro.md" name="מבוא" />
          <FileTree.File path="docs/setup.md" name="התקנה" />
        </FileTree.Folder>
        <FileTree.File path="README.md" />
      </FileTree.Root>
    </div>
  );
}
