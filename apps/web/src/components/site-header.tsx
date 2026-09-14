import { Suspense } from 'react';
import Link from 'next/link';
import { Button } from '@matix/components/button';
import { AppearanceSwitcher } from './appearance-switcher';
import { ThemePicker } from './theme-picker';
import { GitHubStars } from './github-stars';
import { TopNavSearch } from './top-nav-search';
import { MobileNav } from './mobile-nav';
import { Logo } from './logo';
import { getSearchIndex } from '@/lib/search-index';
import { getDocsByCategory } from '@/lib/get-docs';

export function SiteHeader() {
  const searchIndex = getSearchIndex();
  const categories = getDocsByCategory();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <div className="site-header-left">
          <span className="site-header-mobile-nav">
            <MobileNav categories={categories} index={searchIndex} />
          </span>
          <Link href="/" className="site-logo">
            <Logo size={22} />
            matix<span>/ui</span>
          </Link>
          <nav className="site-nav">
            <Link href="/docs/button" className="site-nav-link">
              Components
            </Link>
            <Link href="/tokens" className="site-nav-link">
              Tokens
            </Link>
            <Link href="/charts" className="site-nav-link">
              Charts
            </Link>
            <Link href="/examples" className="site-nav-link">
              Examples
            </Link>
            <Link href="/blocks" className="site-nav-link">
              Blocks
            </Link>
          </nav>
        </div>
        <div className="site-header-right">
          <span className="site-header-search">
            <TopNavSearch index={searchIndex} />
          </span>
          <span className="site-header-theme-picker">
            <ThemePicker />
          </span>
          <span className="site-header-appearance">
            <AppearanceSwitcher />
          </span>
          <Suspense>
            <GitHubStars />
          </Suspense>
          <span className="site-header-customize">
            <Button size="sm" nativeButton={false} render={<Link href="/customize" />}>
              Customize
            </Button>
          </span>
        </div>
      </div>
    </header>
  );
}
