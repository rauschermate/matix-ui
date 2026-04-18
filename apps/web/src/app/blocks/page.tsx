import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blocks — matix/ui',
  description: 'Larger copy-paste building blocks composed from matix/ui primitives.',
};

const blocks = [
  {
    slug: 'left-nav',
    title: 'Left Navigation',
    description: 'Sectioned sidebar with nested items, search, and user footer.',
  },
  {
    slug: 'left-nav-rail',
    title: 'Icon Rail',
    description: 'Compact icon-only sidebar with hover tooltips.',
  },
  {
    slug: 'left-nav-floating',
    title: 'Floating Sidebar',
    description: 'Elevated card-style sidebar with team switcher.',
  },
  {
    slug: 'top-nav',
    title: 'Top Navigation',
    description: 'Logo, dropdown navigation menu, search, and user menu. Drawer on mobile.',
  },
  {
    slug: 'top-nav-minimal',
    title: 'Minimal Landing Nav',
    description: 'Centered brand with side links and a primary CTA. Landing-page style.',
  },
  {
    slug: 'top-nav-dashboard',
    title: 'Dashboard Nav',
    description: 'Two-row app nav: breadcrumb, search, actions, and section tabs.',
  },
];

export default function BlocksPage() {
  return (
    <div className="examples-layout">
      <div className="examples-header">
        <h1>Blocks</h1>
        <p>
          Larger, opinionated compositions built from matix/ui primitives. Copy-paste
          directly into your project — not distributed as library exports.
        </p>
      </div>
      <div className="examples-grid">
        {blocks.map((block) => (
          <Link
            key={block.slug}
            href={`/blocks/${block.slug}`}
            className="example-card"
          >
            <div className="example-card-preview">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  fontSize: 48,
                  fontWeight: 700,
                  color: 'var(--fg-muted)',
                  opacity: 0.3,
                  letterSpacing: '-0.04em',
                }}
              >
                {block.title.charAt(0)}
              </div>
            </div>
            <div className="example-card-body">
              <h3>{block.title}</h3>
              <p>{block.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
