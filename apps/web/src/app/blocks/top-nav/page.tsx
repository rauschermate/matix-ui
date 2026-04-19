import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TopNavBasicBlock } from '../_components/top-nav-basic';
import { TopNavMinimalBlock } from '../_components/top-nav-minimal';
import { TopNavDashboardBlock } from '../_components/top-nav-dashboard';
import { BlockPreview } from '../_components/block-preview';

export const metadata = {
  title: 'Top Navigation Blocks — matix/ui',
  description: 'Top navigation variants: standard app nav, minimal landing nav, dashboard nav.',
};

const componentsDir = join(process.cwd(), 'src/app/blocks/_components');
const readSource = (file: string) =>
  readFileSync(join(componentsDir, file), 'utf8');

const examples = [
  {
    id: 'basic',
    title: 'App navigation',
    description: 'Logo, dropdown navigation menu, search, and user menu. Drawer on mobile.',
    Component: TopNavBasicBlock,
    code: readSource('top-nav-basic.tsx'),
  },
  {
    id: 'minimal',
    title: 'Minimal landing nav',
    description: 'Centered brand with side links and a primary CTA. Landing-page style.',
    Component: TopNavMinimalBlock,
    code: readSource('top-nav-minimal.tsx'),
  },
  {
    id: 'dashboard',
    title: 'Dashboard nav',
    description: 'Two-row app nav: breadcrumb, search, actions, and section tabs.',
    Component: TopNavDashboardBlock,
    code: readSource('top-nav-dashboard.tsx'),
  },
];

export default function TopNavBlocksPage() {
  return (
    <div className="block-stack">
      <header className="block-stack-header">
        <h1>Top Navigation</h1>
        <p>Horizontal navigation patterns — app shells, landing pages, and dashboards.</p>
      </header>
      {examples.map((example) => (
        <section key={example.id} className="block-example" id={example.id}>
          <div className="block-example-header">
            <h2>{example.title}</h2>
            <p>{example.description}</p>
          </div>
          <BlockPreview code={example.code}>
            <example.Component />
          </BlockPreview>
        </section>
      ))}
    </div>
  );
}
