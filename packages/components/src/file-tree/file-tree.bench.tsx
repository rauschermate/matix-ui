import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { FileTree } from './file-tree';

const files = Array.from({ length: 20 }, (_, i) => `src/components/file-${i}.tsx`);

describe('FileTree SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed tree to HTML', () => {
        renderToStaticMarkup(
          <FileTree.Root aria-label="Files">
            <FileTree.Folder path="src">
              <FileTree.Folder path="src/components">
                {files.map((path) => (
                  <FileTree.File key={path} path={path} />
                ))}
              </FileTree.Folder>
            </FileTree.Folder>
            <FileTree.File path="package.json" />
          </FileTree.Root>,
        );
      }),
      bench('render an open tree of 20 files with badges to HTML', () => {
        renderToStaticMarkup(
          <FileTree.Root
            aria-label="Files"
            defaultExpanded={['src', 'src/components']}
            defaultSelectedPath={files[3]}
          >
            <FileTree.Folder path="src">
              <FileTree.Folder path="src/components">
                {files.map((path) => (
                  <FileTree.File key={path} path={path}>
                    <FileTree.Actions>M</FileTree.Actions>
                  </FileTree.File>
                ))}
              </FileTree.Folder>
            </FileTree.Folder>
            <FileTree.File path="package.json" />
          </FileTree.Root>,
        );
      }),
    );
  });
});
