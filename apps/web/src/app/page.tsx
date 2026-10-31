import Link from 'next/link';
import * as stylex from '@stylexjs/stylex';
import { Button } from '@matix/components/button';
import { Card } from '@matix/components/card';
import { Badge } from '@matix/components/badge';
import { Code } from '@matix/components/code';
import { CopyButton } from '@/components/copy-button';
import { styles as copyButtonStyles } from '@/components/copy-button.styles';
import { StyleXIcon } from '@/components/stylex-icon';
import { getAllDocs } from '@/lib/get-docs';
import { styles } from './page.styles';

const INSTALL_CMD = 'bun add @matix/components';

export default function HomePage() {
  const docs = getAllDocs();

  return (
    <main>
      {/* Hero */}
      <section {...stylex.props(styles.hero)}>
        <Badge variant="outline" size="lg" icon={<StyleXIcon />} sx={styles.heroBadge}>
          The StyleX design system
        </Badge>
        <h1 {...stylex.props(styles.heroTitle)}>Build your typed, themable design system</h1>
        <p {...stylex.props(styles.heroSubtitle)}>
          A high-performance React component library built on Base UI and StyleX. Accessible,
          composable, and fast. Every component ships under 5KB gzipped.
        </p>
        <div {...stylex.props(styles.heroActions)}>
          <Button
            variant="solid"
            size="lg"
            nativeButton={false}
            render={<Link href="/customize" />}
          >
            Customize
          </Button>
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<Link href="/docs/button" />}
          >
            Browse components
          </Button>
        </div>
        <div {...stylex.props(styles.heroInstall)}>
          <Code.Block size="sm" sx={styles.heroInstallCode}>
            {INSTALL_CMD}
          </Code.Block>
          <CopyButton text={INSTALL_CMD} sx={copyButtonStyles.centered} />
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="features-grid">
          <Card variant="ghost" sx={styles.featureCard}>
            <Card.Body sx={styles.featureCardBody}>
              <div className="feature-card-icon">0</div>
              <Card.Title sx={styles.featureCardTitle}>Zero Runtime</Card.Title>
              <Card.Description>
                StyleX compiles all styles at build time. No CSS-in-JS runtime, no style injection,
                no FOUC. Just static CSS.
              </Card.Description>
            </Card.Body>
          </Card>
          <Card variant="ghost" sx={styles.featureCard}>
            <Card.Body sx={styles.featureCardBody}>
              <div className="feature-card-icon">A</div>
              <Card.Title sx={styles.featureCardTitle}>Accessible</Card.Title>
              <Card.Description>
                Built on Base UI primitives with full WAI-ARIA support. Keyboard navigation, focus
                management, and screen reader support out of the box.
              </Card.Description>
            </Card.Body>
          </Card>
          <Card variant="ghost" sx={styles.featureCard}>
            <Card.Body sx={styles.featureCardBody}>
              <div className="feature-card-icon">&lt;5K</div>
              <Card.Title sx={styles.featureCardTitle}>Tiny Bundles</Card.Title>
              <Card.Description>
                Every component ships under 5KB gzipped. Per-component entry points for optimal
                tree-shaking.
              </Card.Description>
            </Card.Body>
          </Card>
          <Card variant="ghost" sx={styles.featureCard}>
            <Card.Body sx={styles.featureCardBody}>
              <div className="feature-card-icon">RSC</div>
              <Card.Title sx={styles.featureCardTitle}>Server Components</Card.Title>
              <Card.Description>
                Static components like Badge, Card, and Separator are server components — zero
                JavaScript shipped to the browser.
              </Card.Description>
            </Card.Body>
          </Card>
          <Card variant="ghost" sx={styles.featureCard}>
            <Card.Body sx={styles.featureCardBody}>
              <div className="feature-card-icon">{'{}'}</div>
              <Card.Title sx={styles.featureCardTitle}>Composable</Card.Title>
              <Card.Description>
                Compound component patterns with namespace exports. Override any style with the sx
                prop. Uncontrolled by default, controlled as opt-in.
              </Card.Description>
            </Card.Body>
          </Card>
          <Card variant="ghost" sx={styles.featureCard}>
            <Card.Body sx={styles.featureCardBody}>
              <div className="feature-card-icon">DM</div>
              <Card.Title sx={styles.featureCardTitle}>Dark Mode</Card.Title>
              <Card.Description>
                Automatic dark mode via CSS media queries. No React context, no hydration mismatch.
                Custom themes with stylex.createTheme().
              </Card.Description>
            </Card.Body>
          </Card>
        </div>
      </section>

      {/* Component Grid */}
      <section className="component-grid-section">
        <h2 className="features-title">{docs.length} Components</h2>
        <div className="component-grid">
          {docs.map((doc) => (
            <Link key={doc.slug} href={`/docs/${doc.slug}`} className="component-card">
              <span>{doc.title}</span>
              {doc.rsc && (
                <Badge size="sm" variant="soft">
                  RSC
                </Badge>
              )}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
