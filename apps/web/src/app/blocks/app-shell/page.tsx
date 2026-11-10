import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AppShellSidebarBlock } from '../_components/app-shell-sidebar';
import { BlockPreview } from '../_components/block-preview';

export const metadata = {
  title: 'App Shell Blocks — matix/ui',
  description: 'An app shell with a collapsible sidebar, a top bar, and a mobile drawer.',
};

const componentsDir = join(process.cwd(), 'src/app/blocks/_components');
const files = ['app-shell-sidebar.tsx', 'app-shell-sidebar.styles.ts'];
const code = files
  .map((file) => `// ${file}\n\n${readFileSync(join(componentsDir, file), 'utf8')}`)
  .join('\n');

export default function AppShellBlocksPage() {
  return (
    <div className="block-stack">
      <header className="block-stack-header">
        <h1>App Shell</h1>
        <p>A sidebar and a top bar for app pages. Copy the file, then edit the nav items.</p>
      </header>
      <section className="block-example" id="sidebar">
        <div className="block-example-header">
          <h2>Collapsible sidebar</h2>
          <p>
            Two labelled nav groups, an icon rail with tooltips, a user menu, and a drawer below
            768px.
          </p>
        </div>
        <BlockPreview code={code}>
          <AppShellSidebarBlock />
        </BlockPreview>
      </section>
    </div>
  );
}
