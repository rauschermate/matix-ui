import { Suspense } from 'react';
import Link from 'next/link';
import { Button } from '@matix/components/button';
import { AppearanceSwitcher } from './appearance-switcher';
import { ThemePicker } from './theme-picker';
import { GitHubStars } from './github-stars';
import { TopNavSearch } from './top-nav-search';
import { getSearchIndex } from '@/lib/search-index';

export function SiteHeader() {
  const searchIndex = getSearchIndex();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <Link href="/" className="site-logo">
            matix<span>/ui</span>
          </Link>
          <nav className="site-nav">
            <Link href="/docs/button" className="site-nav-link">
              Components
            </Link>
            <Link href="/colors" className="site-nav-link">
              Colors
            </Link>
            <Link href="/examples" className="site-nav-link">
              Examples
            </Link>
            <Link href="/blocks" className="site-nav-link">
              Blocks
            </Link>
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <TopNavSearch index={searchIndex} />
          <ThemePicker />
          <AppearanceSwitcher />
          <Suspense>
            <GitHubStars />
          </Suspense>
          <Button size="sm" nativeButton={false} render={<Link href="/customize" />}>
            Customize
          </Button>
        </div>
      </div>
    </header>
  );
}
