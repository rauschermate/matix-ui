import Link from 'next/link';
import { getAllDocs } from '@/lib/get-docs';

export default function HomePage() {
  const docs = getAllDocs();

  return (
    <main>
      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">
          Zero-runtime CSS &middot; Built on Base UI
        </div>
        <h1 className="hero-title">
          Build your UI
          <br />
          with zero runtime.
        </h1>
        <p className="hero-subtitle">
          A high-performance React component library built on Base UI and StyleX.
          Accessible, composable, and fast. Every component ships under 5KB gzipped.
        </p>
        <div className="hero-actions">
          <Link href="/docs/button" className="hero-btn-primary">
            Browse Components
          </Link>
          <Link href="/examples" className="hero-btn-secondary">
            View Examples
          </Link>
        </div>
        <div className="hero-install">
          <code>bun add @matix/components</code>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-card-icon">0</div>
            <h3>Zero Runtime</h3>
            <p>
              StyleX compiles all styles at build time. No CSS-in-JS runtime,
              no style injection, no FOUC. Just static CSS.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon">A</div>
            <h3>Accessible</h3>
            <p>
              Built on Base UI primitives with full WAI-ARIA support.
              Keyboard navigation, focus management, and screen reader
              support out of the box.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon">&lt;5K</div>
            <h3>Tiny Bundles</h3>
            <p>
              Every component ships under 5KB gzipped. Per-component
              entry points for optimal tree-shaking.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon">RSC</div>
            <h3>Server Components</h3>
            <p>
              Static components like Badge, Card, and Separator are
              server components — zero JavaScript shipped to the browser.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon">{'{}'}</div>
            <h3>Composable</h3>
            <p>
              Compound component patterns with namespace exports.
              Override any style with the sx prop. Uncontrolled by default,
              controlled as opt-in.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon">DM</div>
            <h3>Dark Mode</h3>
            <p>
              Automatic dark mode via CSS media queries. No React context,
              no hydration mismatch. Custom themes with stylex.createTheme().
            </p>
          </div>
        </div>
      </section>

      {/* Component Grid */}
      <section className="component-grid-section">
        <h2 className="features-title">{docs.length} Components</h2>
        <div className="component-grid">
          {docs.map((doc) => (
            <Link
              key={doc.slug}
              href={`/docs/${doc.slug}`}
              className="component-card"
            >
              <span>{doc.title}</span>
              {doc.rsc && <span className="sidebar-badge">RSC</span>}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
