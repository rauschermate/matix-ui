import type { Metadata } from 'next';
import Link from 'next/link';
import { CodeBlock } from '@/components/code-block';

export const metadata: Metadata = {
  title: 'Introduction — matix/ui',
  description:
    'matix/ui is a high-performance React component library built on Base UI and StyleX.',
};

export default function IntroductionPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Introduction</h1>
        <p className="docs-description">
          matix/ui is a high-performance React component library built on Base UI primitives and
          StyleX for zero-runtime styling.
        </p>
      </header>

      <section className="docs-section" style={{ marginTop: 0 }}>
        <h2 className="docs-section-title">Why matix/ui?</h2>
        <p className="docs-section-description">
          matix/ui combines the accessibility guarantees of Base UI with the performance of StyleX's
          compile-time CSS extraction. Every component ships under 5KB gzipped, supports dark mode
          via CSS media queries (no JavaScript), and is accessible by default.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
          <div
            style={{
              padding: 20,
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Zero Runtime</h3>
            <p style={{ fontSize: 13, color: 'var(--fg-muted)', lineHeight: 1.6 }}>
              StyleX compiles all styles at build time into atomic CSS classes. No CSS-in-JS
              runtime, no style injection, no FOUC.
            </p>
          </div>
          <div
            style={{
              padding: 20,
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Accessible</h3>
            <p style={{ fontSize: 13, color: 'var(--fg-muted)', lineHeight: 1.6 }}>
              Built on Base UI with full WAI-ARIA support, keyboard navigation, and screen reader
              compatibility.
            </p>
          </div>
          <div
            style={{
              padding: 20,
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Server Components</h3>
            <p style={{ fontSize: 13, color: 'var(--fg-muted)', lineHeight: 1.6 }}>
              Static components (Badge, Card, Separator, Kbd, Code, Skeleton) are RSC-safe and ship
              zero JavaScript.
            </p>
          </div>
          <div
            style={{
              padding: 20,
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Composable</h3>
            <p style={{ fontSize: 13, color: 'var(--fg-muted)', lineHeight: 1.6 }}>
              Override any style with the{' '}
              <code
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  background: 'var(--bg-muted)',
                  padding: '2px 4px',
                  borderRadius: 3,
                }}
              >
                sx
              </code>{' '}
              prop. Uncontrolled by default, controlled as opt-in.
            </p>
          </div>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Architecture</h2>
        <p className="docs-section-description">
          The library is structured as a monorepo with clear dependency layers:
        </p>
        <CodeBlock
          className="docs-import"
          style={{ lineHeight: 1.8 }}
        >{`@matix/tokens    → Design tokens (colors, spacing, motion, typography)
@matix/core      → Shared hooks, animations, utilities
@matix/components → 36 UI components built on Base UI + StyleX`}</CodeBlock>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Next Steps</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link
            href="/docs/installation"
            style={{
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'underline',
              textUnderlineOffset: 4,
            }}
          >
            Installation &rarr;
          </Link>
          <Link
            href="/guides/theming"
            style={{
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'underline',
              textUnderlineOffset: 4,
            }}
          >
            Theming Guide &rarr;
          </Link>
          <Link
            href="/docs/button"
            style={{
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'underline',
              textUnderlineOffset: 4,
            }}
          >
            Browse Components &rarr;
          </Link>
        </div>
      </section>
    </article>
  );
}
