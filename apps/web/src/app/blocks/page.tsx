import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ComponentType } from 'react';
import type { Metadata } from 'next';
import { blockPrompt } from '@/lib/block-prompt';
import { AiChatBlock } from './_components/ai-chat';
import { AppShellSidebarBlock } from './_components/app-shell-sidebar';
import { BlockNav } from './_components/block-nav';
import { BlockPreview } from './_components/block-preview';
import { LeftNavBasicBlock } from './_components/left-nav-basic';
import { LeftNavFloatingBlock } from './_components/left-nav-floating';
import { LeftNavRailBlock } from './_components/left-nav-rail';
import { TopNavBasicBlock } from './_components/top-nav-basic';
import { TopNavDashboardBlock } from './_components/top-nav-dashboard';
import { TopNavMinimalBlock } from './_components/top-nav-minimal';

export const metadata: Metadata = {
  title: 'Blocks — matix/ui',
  description: 'Larger copy-paste building blocks composed from matix/ui primitives.',
};

interface Block {
  id: string;
  title: string;
  description: string;
  Component: ComponentType;
  component: string;
  files: string[];
}

const blocks: Block[] = [
  {
    id: 'app-shell',
    title: 'App Shell',
    description: 'A dashboard with a collapsible sidebar, charts, and a table.',
    Component: AppShellSidebarBlock,
    component: 'AppShellSidebarBlock',
    files: ['app-shell-sidebar.tsx', 'app-shell-sidebar.styles.ts'],
  },
  {
    id: 'ai-chat',
    title: 'AI Chat',
    description: 'A chat screen with a model menu, a streamed reply, tool calls, and sources.',
    Component: AiChatBlock,
    component: 'AiChatBlock',
    files: ['ai-chat.tsx', 'ai-chat.styles.ts'],
  },
  {
    id: 'sidebar-sectioned',
    title: 'Sectioned Sidebar',
    description: 'Grouped items with nested projects, a search field, and a user footer.',
    Component: LeftNavBasicBlock,
    component: 'LeftNavBasicBlock',
    files: ['left-nav-basic.tsx', 'left-nav-basic.styles.ts'],
  },
  {
    id: 'sidebar-rail',
    title: 'Icon Rail',
    description: 'A compact sidebar of icons with tooltips.',
    Component: LeftNavRailBlock,
    component: 'LeftNavRailBlock',
    files: ['left-nav-rail.tsx'],
  },
  {
    id: 'sidebar-floating',
    title: 'Floating Sidebar',
    description: 'An elevated sidebar card with a team switcher.',
    Component: LeftNavFloatingBlock,
    component: 'LeftNavFloatingBlock',
    files: ['left-nav-floating.tsx', 'left-nav-floating.styles.ts'],
  },
  {
    id: 'top-nav-app',
    title: 'App Navigation',
    description: 'A logo, a dropdown menu, a search field, and a user menu.',
    Component: TopNavBasicBlock,
    component: 'TopNavBasicBlock',
    files: ['top-nav-basic.tsx', 'top-nav-basic.styles.ts'],
  },
  {
    id: 'top-nav-minimal',
    title: 'Landing Navigation',
    description: 'A centered brand with side links and a primary action.',
    Component: TopNavMinimalBlock,
    component: 'TopNavMinimalBlock',
    files: ['top-nav-minimal.tsx'],
  },
  {
    id: 'top-nav-dashboard',
    title: 'Dashboard Navigation',
    description: 'Two rows: a breadcrumb, a search field, actions, and section tabs.',
    Component: TopNavDashboardBlock,
    component: 'TopNavDashboardBlock',
    files: ['top-nav-dashboard.tsx', 'top-nav-dashboard.styles.ts'],
  },
];

const componentsDir = join(process.cwd(), 'src/app/blocks/_components');

export default function BlocksPage() {
  return (
    <div className="block-stack">
      <header className="block-stack-header">
        <h1>Building blocks for your next app</h1>
        <p>
          Larger compositions built from matix/ui primitives. Copy the code, or give the prompt to
          your coding agent.
        </p>
      </header>
      <BlockNav items={blocks.map(({ id, title }) => ({ id, title }))} />
      {blocks.map(({ Component, ...block }) => {
        const files = block.files.map((name) => ({
          name,
          content: readFileSync(join(componentsDir, name), 'utf8'),
        }));
        const code =
          files.length === 1
            ? files[0].content
            : files.map((file) => `// ${file.name}\n\n${file.content}`).join('\n');

        return (
          <section key={block.id} id={block.id} className="block-example">
            <BlockPreview
              title={block.title}
              description={block.description}
              code={code}
              prompt={blockPrompt({ ...block, files })}
            >
              <Component />
            </BlockPreview>
          </section>
        );
      })}
    </div>
  );
}
