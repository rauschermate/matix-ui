'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, ChevronRight, ChevronLeft, Sun, Moon, Check } from 'lucide-react';
import { IconButton } from '@matixui/components/icon-button';
import { Button } from '@matixui/components/button';
import { Drawer } from '@matixui/components/drawer';
import { useSiteTheme } from '@/lib/use-site-theme';
import { useAppearance } from '@/lib/use-appearance';
import { CHARTS } from './charts-playground/chart-nav';
import { styles } from './mobile-nav.styles';
import { TopNavSearch } from './top-nav-search';
import type { DocCategory } from '@/lib/get-docs';
import type { SearchEntry } from '@/lib/search-index';

type Level = 'root' | 'components' | 'charts';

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
  const [appearance, setAppearanceMode] = useAppearance();
  const previousLevel = useRef<Level>('root');
  const backRef = useRef<HTMLButtonElement>(null);
  const componentsRef = useRef<HTMLButtonElement>(null);
  const chartsRef = useRef<HTMLButtonElement>(null);

  // A level switch unmounts the button that had focus. Move focus to the
  // matching control of the new level, so keyboard users keep their place.
  useEffect(() => {
    const from = previousLevel.current;
    previousLevel.current = level;
    if (from === level || !open) return;
    if (level !== 'root') backRef.current?.focus();
    else if (from === 'components') componentsRef.current?.focus();
    else chartsRef.current?.focus();
  }, [level, open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) setLevel('root');
  }, [open]);

  const current = (href: string) => (pathname === href ? 'page' : undefined);

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger
        render={<IconButton variant="ghost" size="sm" aria-label="Open navigation" />}
      >
        <Menu size={18} aria-hidden="true" />
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop />
        <Drawer.Popup side="left" aria-label="Navigation">
          <nav className="mobile-nav-panel" aria-label="Site">
            {level === 'root' ? (
              <>
                <div className="mobile-nav-search">
                  <TopNavSearch index={index} />
                </div>
                <ul className="mobile-nav-list">
                  <li>
                    <Button
                      ref={componentsRef}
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
                    <Link
                      href="/tokens"
                      className="mobile-nav-row"
                      aria-current={current('/tokens')}
                    >
                      Tokens
                    </Link>
                  </li>
                  <li>
                    <Button
                      ref={chartsRef}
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
                    <Link
                      href="/blocks"
                      className="mobile-nav-row"
                      aria-current={current('/blocks')}
                    >
                      Blocks
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/customize"
                      className="mobile-nav-row"
                      aria-current={current('/customize')}
                    >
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
                  ref={backRef}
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
                        <Link
                          href={chart.href}
                          className="mobile-nav-row"
                          aria-current={current(chart.href)}
                        >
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
                  ref={backRef}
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
                          <Link
                            href={`/docs/${doc.slug}`}
                            className="mobile-nav-row"
                            aria-current={current(`/docs/${doc.slug}`)}
                          >
                            <span>{doc.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </>
            )}
          </nav>
        </Drawer.Popup>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
