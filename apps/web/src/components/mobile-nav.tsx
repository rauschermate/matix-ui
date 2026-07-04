'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, ChevronRight, ChevronLeft, Sun, Moon, Check } from 'lucide-react';
import * as stylex from '@stylexjs/stylex';
import { IconButton } from '@matix/components/icon-button';
import { Button } from '@matix/components/button';
import { Drawer } from '@matix/components/drawer';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';
import { useSiteTheme } from '@/lib/use-site-theme';
import { CHARTS } from './charts-playground/chart-nav';
import { TopNavSearch } from './top-nav-search';
import type { DocCategory } from '@/lib/get-docs';
import type { SearchEntry } from '@/lib/search-index';

type Level = 'root' | 'components' | 'charts';
type Appearance = 'light' | 'dark';

// Mirrors the `.mobile-nav-row` / `.mobile-nav-back` rhythm (globals.css) so the
// two Button-based rows sit flush with their raw-button siblings.
const styles = stylex.create({
  navRowButton: {
    display: 'flex',
    width: '100%',
    justifyContent: 'space-between',
    paddingBlock: spacing['2.5'],
    paddingInlineStart: spacing['3'],
    paddingInlineEnd: spacing['3'],
    fontSize: fontSize.base,
    fontWeight: fontWeight.normal,
  },
  backButton: {
    justifyContent: 'flex-start',
    gap: spacing['1.5'],
    paddingBlock: spacing['2'],
    paddingInlineStart: spacing['3'],
    paddingInlineEnd: spacing['3'],
    marginBottom: spacing['1'],
    fontSize: fontSize.sm,
    fontWeight: fontWeight.normal,
    color: {
      default: colors.fgSubtle,
      ':hover': colors.fgBase,
    },
  },
});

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
                    <button
                      type="button"
                      className="mobile-nav-row mobile-nav-row-button"
                      onClick={() => setLevel('components')}
                    >
                      <span>Components</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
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
                    <Link href="/examples" className="mobile-nav-row">
                      Examples
                    </Link>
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

                  <li className="mobile-nav-divider" aria-hidden="true" />

                  <li className="mobile-nav-section-label">Theme</li>
                  {themes.map((t) => {
                    const selected = t.id === themeId;
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          className="mobile-nav-row mobile-nav-row-button"
                          aria-pressed={selected}
                          onClick={() => setTheme(t.id)}
                        >
                          <span>{t.name}</span>
                          {selected && <Check size={16} aria-hidden="true" />}
                        </button>
                      </li>
                    );
                  })}

                  <li className="mobile-nav-divider" aria-hidden="true" />

                  <li className="mobile-nav-section-label">Appearance</li>
                  <li>
                    <button
                      type="button"
                      className="mobile-nav-row mobile-nav-row-button"
                      aria-pressed={appearance === 'light'}
                      onClick={() => setAppearanceMode('light')}
                    >
                      <span className="mobile-nav-row-label">
                        <Sun size={16} aria-hidden="true" />
                        Light
                      </span>
                      {appearance === 'light' && <Check size={16} aria-hidden="true" />}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="mobile-nav-row mobile-nav-row-button"
                      aria-pressed={appearance === 'dark'}
                      onClick={() => setAppearanceMode('dark')}
                    >
                      <span className="mobile-nav-row-label">
                        <Moon size={16} aria-hidden="true" />
                        Dark
                      </span>
                      {appearance === 'dark' && <Check size={16} aria-hidden="true" />}
                    </button>
                  </li>
                </ul>
              </>
            ) : level === 'charts' ? (
              <>
                <Button variant="ghost" size="sm" sx={styles.backButton} onClick={() => setLevel('root')}>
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
                <button type="button" className="mobile-nav-back" onClick={() => setLevel('root')}>
                  <ChevronLeft size={16} aria-hidden="true" />
                  Back
                </button>
                {categories.map((category) => (
                  <section key={category.label} className="mobile-nav-category">
                    <p className="mobile-nav-category-label">{category.label}</p>
                    <ul className="mobile-nav-list">
                      {category.components.map((doc) => (
                        <li key={doc.slug}>
                          <Link href={`/docs/${doc.slug}`} className="mobile-nav-row">
                            <span>{doc.title}</span>
                            {doc.rsc && <span className="mobile-nav-badge">RSC</span>}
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
