import Link from 'next/link';
import { Heart } from 'lucide-react';
import * as stylex from '@stylexjs/stylex';
import { Button } from '@matix/components/button';
import { Badge } from '@matix/components/badge';
import { Code } from '@matix/components/code';
import { CopyButton } from '@/components/copy-button';
import { StyleXIcon } from '@/components/stylex-icon';
import { HomeShowcase } from '@/components/home-showcase';
import { QUICKSTART_PROMPT } from '@/lib/quickstart';
import { styles } from './page.styles';

export default function HomePage() {
  return (
    <main id="main">
      {/* Hero */}
      <section {...stylex.props(styles.hero)}>
        <Badge variant="outline" size="lg" icon={<StyleXIcon />} sx={styles.heroBadge}>
          The StyleX design system
        </Badge>
        <h1 {...stylex.props(styles.heroTitle)}>The design system your AI agents can’t fuck up</h1>
        <p {...stylex.props(styles.heroSubtitle)}>
          A type-safe, high-performance React component library that keeps your design system
          consistent, no matter who’s writing the code.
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
        <div {...stylex.props(styles.quickstart)}>
          <p {...stylex.props(styles.quickstartLabel)}>
            Quickstart: paste this prompt into your coding agent
          </p>
          <div {...stylex.props(styles.quickstartPrompt)}>
            <Code.Block size="sm" sx={styles.quickstartCode}>
              {QUICKSTART_PROMPT}
            </Code.Block>
            <CopyButton text={QUICKSTART_PROMPT} />
          </div>
        </div>
      </section>

      <HomeShowcase />

      <footer {...stylex.props(styles.footer)}>
        Built with{' '}
        <Heart size={14} role="img" aria-label="love" {...stylex.props(styles.footerHeart)} /> by{' '}
        <a
          href="https://x.com/rauschermate"
          target="_blank"
          rel="noreferrer"
          {...stylex.props(styles.footerLink)}
        >
          rauschermate
        </a>
      </footer>
    </main>
  );
}
