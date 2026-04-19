import { LeftNavBasicBlock } from '../_components/left-nav-basic';
import { LeftNavRailBlock } from '../_components/left-nav-rail';
import { LeftNavFloatingBlock } from '../_components/left-nav-floating';

export const metadata = {
  title: 'Left Navigation Blocks — matix/ui',
  description: 'Sidebar navigation variants: sectioned, icon rail, and floating.',
};

const examples = [
  {
    id: 'basic',
    title: 'Sectioned sidebar',
    description: 'Grouped items with nested projects, search, and user footer.',
    Component: LeftNavBasicBlock,
  },
  {
    id: 'rail',
    title: 'Icon rail',
    description: 'Compact icon-only sidebar with tooltips on hover.',
    Component: LeftNavRailBlock,
  },
  {
    id: 'floating',
    title: 'Floating sidebar',
    description: 'Elevated card-style sidebar with a team switcher.',
    Component: LeftNavFloatingBlock,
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
          <div className="block-example-frame">
            <example.Component />
          </div>
        </section>
      ))}
    </div>
  );
}
