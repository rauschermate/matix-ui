import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Examples — matix/ui',
  description: 'Full-page examples showcasing matix/ui components in realistic layouts.',
};

const examples = [
  {
    slug: 'dashboard',
    title: 'Dashboard',
    description: 'A complete dashboard with stats cards, navigation, and data table.',
  },
  {
    slug: 'authentication',
    title: 'Authentication',
    description: 'Login and signup forms with validation and social auth buttons.',
  },
  {
    slug: 'settings',
    title: 'Settings',
    description: 'A settings page with tabs, form fields, switches, and selects.',
  },
];

export default function ExamplesPage() {
  return (
    <div className="examples-layout">
      <div className="examples-header">
        <h1>Examples</h1>
        <p>
          Full-page examples built with matix/ui components. Use these as starting
          points for your own projects.
        </p>
      </div>
      <div className="examples-grid">
        {examples.map((example) => (
          <Link
            key={example.slug}
            href={`/examples/${example.slug}`}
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
                {example.title.charAt(0)}
              </div>
            </div>
            <div className="example-card-body">
              <h3>{example.title}</h3>
              <p>{example.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
