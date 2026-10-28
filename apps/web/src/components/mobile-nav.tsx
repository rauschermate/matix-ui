'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, ChevronRight, ChevronLeft, Sun, Moon, Check } from 'lucide-react';
import { IconButton } from '@matix/components/icon-button';
import { Button } from '@matix/components/button';
import { Badge } from '@matix/components/badge';
import { Drawer } from '@matix/components/drawer';
import { useSiteTheme } from '@/lib/use-site-theme';
import { CHARTS } from './charts-playground/chart-nav';
import { styles } from './mobile-nav.styles';
import { TopNavSearch } from './top-nav-search';
import type { DocCategory } from '@/lib/get-docs';
import type { SearchEntry } from '@/lib/search-index';

type Level = 'root' | 'components' | 'charts';
type Appearance = 'light' | 'dark';

export function MobileNav({
  categories,
  index,
}: {
  categories: DocCategory[];
  index: SearchEntry[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<Level>('root');
  const { themeId, setTheme, themes } = useSiteTheme();
  const [appearance, setAppearance] = useState<Appearance>('light');

  useEffect(() => {
    const stored = localStorage.getItem('appearance') as Appearance | null;
    setAppearance(
      stored === 'dark' || stored === 'light'
        ? stored
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light',
    );
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) setLevel('root');
  }, [open]);

  function setAppearanceMode(next: Appearance) {
    setAppearance(next);
    document.documentElement.setAttribute('data-appearance', next);
    localStorage.setItem('appearance', next);
  }

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger
        render={<IconButton variant="ghost" size="sm" aria-label="Open navigation" />}
      >
        <Menu size={18} aria-hidden="true" />
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop />
        <Drawer.Popup side="left">
          <div className="mobile-nav-panel">
            {level === 'root' ? (
              <>
                <div className="mobile-nav-search">
                  <TopNavSearch index={index} />
                </div>
                <ul className="mobile-nav-list">
                  <li>
                    <Button
                      variant="ghost"
                      size="sm"
                      sx={styles.navRowButton}
                      onClick={() => setLevel('components')}
                    >
                      <span>Components</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </Button>
                  </li>
                  <li>
                    <Link href="/tokens" className="mobile-nav-row">
                      Tokens
                    </Link>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      size="sm"
                      sx={styles.navRowButton}
                      onClick={() => setLevel('charts')}
                    >
                      <span>Charts</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </Button>
                  </li>
                  <li>
                    <Link href="/blocks" className="mobile-nav-row">
                      Blocks
                    </Link>
                  </li>
                  <li>
                    <Link href="/customize" className="mobile-nav-row">
                      Customize
                    </Link>
                  </li>

                  {themes.length > 1 && (
                    <>
                      <li className="mobile-nav-divider" aria-hidden="true" />

                      <li className="mobile-nav-section-label">Theme</li>
                      {themes.map((t) => {
                        const selected = t.id === themeId;
                        return (
                          <li key={t.id}>
                            <Button
                              variant="ghost"
                              size="sm"
                              sx={styles.navRowButton}
                              aria-pressed={selected}
                              onClick={() => setTheme(t.id)}
                            >
                              <span>{t.name}</span>
                              {selected && <Check size={16} aria-hidden="true" />}
                            </Button>
                          </li>
                        );
                      })}
                    </>
                  )}

                  <li className="mobile-nav-divider" aria-hidden="true" />

                  <li className="mobile-nav-section-label">Appearance</li>
                  <li>
                    <Button
                      variant="ghost"
                      size="sm"
                      sx={styles.navRowButton}
                      aria-pressed={appearance === 'light'}
                      onClick={() => setAppearanceMode('light')}
                    >
                      <span className="mobile-nav-row-label">
                        <Sun size={16} aria-hidden="true" />
                        Light
                      </span>
                      {appearance === 'light' && <Check size={16} aria-hidden="true" />}
                    </Button>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      size="sm"
                      sx={styles.navRowButton}
                      aria-pressed={appearance === 'dark'}
                      onClick={() => setAppearanceMode('dark')}
                    >
                      <span className="mobile-nav-row-label">
                        <Moon size={16} aria-hidden="true" />
                        Dark
                      </span>
                      {appearance === 'dark' && <Check size={16} aria-hidden="true" />}
                    </Button>
                  </li>
                </ul>
              </>
            ) : level === 'charts' ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  sx={styles.backButton}
                  onClick={() => setLevel('root')}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  Back
                </Button>
                <section className="mobile-nav-category">
                  <p className="mobile-nav-category-label">Charts</p>
                  <ul className="mobile-nav-list">
                    {CHARTS.map((chart) => (
                      <li key={chart.href}>
                        <Link href={chart.href} className="mobile-nav-row">
                          <span>{chart.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  sx={styles.backButton}
                  onClick={() => setLevel('root')}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  Back
                </Button>
                {categories.map((category) => (
                  <section key={category.label} className="mobile-nav-category">
                    <p className="mobile-nav-category-label">{category.label}</p>
                    <ul className="mobile-nav-list">
                      {category.components.map((doc) => (
                        <li key={doc.slug}>
                          <Link href={`/docs/${doc.slug}`} className="mobile-nav-row">
                            <span>{doc.title}</span>
                            {doc.rsc && (
                              <Badge size="sm" variant="soft">
                                RSC
                              </Badge>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </>
            )}
          </div>
        </Drawer.Popup>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
