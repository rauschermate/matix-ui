import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blocks — matix/ui',
  description: 'Larger copy-paste building blocks composed from matix/ui primitives.',
};

const blocks = [
  {
    slug: 'app-shell',
    title: 'App Shell',
    description: 'Collapsible sidebar with a top bar, user menu, and mobile drawer.',
  },
  {
    slug: 'left-nav',
    title: 'Left Navigation',
    description: 'Sidebar layouts — sectioned, icon rail, and floating variants.',
  },
  {
    slug: 'top-nav',
    title: 'Top Navigation',
    description: 'Horizontal nav — app, minimal landing, and dashboard variants.',
  },
];

export default function BlocksPage() {
  return (
    <div className="examples-layout">
      <div className="examples-header examples-header-centered">
        <h1>Building blocks for your next app</h1>
        <p>
          Larger, opinionated compositions built from matix/ui primitives. Copy-paste directly into
          your project — not distributed as library exports.
        </p>
      </div>
      <div className="examples-grid">
        {blocks.map((block) => (
          <Link key={block.slug} href={`/blocks/${block.slug}`} className="example-card">
            <div className="example-card-preview">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  fontSize: 36,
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
