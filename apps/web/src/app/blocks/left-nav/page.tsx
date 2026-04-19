import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LeftNavBasicBlock } from '../_components/left-nav-basic';
import { LeftNavRailBlock } from '../_components/left-nav-rail';
import { LeftNavFloatingBlock } from '../_components/left-nav-floating';
import { BlockPreview } from '../_components/block-preview';

export const metadata = {
  title: 'Left Navigation Blocks — matix/ui',
  description: 'Sidebar navigation variants: sectioned, icon rail, and floating.',
};

const componentsDir = join(process.cwd(), 'src/app/blocks/_components');
const readSource = (file: string) =>
  readFileSync(join(componentsDir, file), 'utf8');

const examples = [
  {
    id: 'basic',
    title: 'Sectioned sidebar',
    description: 'Grouped items with nested projects, search, and user footer.',
    Component: LeftNavBasicBlock,
    code: readSource('left-nav-basic.tsx'),
  },
  {
    id: 'rail',
    title: 'Icon rail',
    description: 'Compact icon-only sidebar with tooltips on hover.',
    Component: LeftNavRailBlock,
    code: readSource('left-nav-rail.tsx'),
  },
  {
    id: 'floating',
    title: 'Floating sidebar',
    description: 'Elevated card-style sidebar with a team switcher.',
    Component: LeftNavFloatingBlock,
    code: readSource('left-nav-floating.tsx'),
  },
];

export default function LeftNavBlocksPage() {
  return (
    <div className="block-stack">
      <header className="block-stack-header">
        <h1>Left Navigation</h1>
        <p>Sidebar layouts for app shells — pick the density and style that fits.</p>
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
