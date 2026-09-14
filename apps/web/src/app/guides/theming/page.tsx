import { CodeBlock } from '@/components/code-block';
import { Table } from '@matix/components/table';
import { Separator } from '@matix/components/separator';

export const metadata = {
  title: 'Theming — matix/ui',
  description:
    'The StyleX-only styling contract, custom themes, manual dark mode, brand tokens, and high-contrast mode in matix/ui.',
};

export default function ThemingPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Theming</h1>
        <p className="docs-description">
          How matix/ui theming works, creating custom themes with stylex.createTheme(), manual dark
          mode toggle, brand token customization, and high-contrast mode.
        </p>
      </header>

      <div className="md-content">
        <p className="md-p">
          matix/ui themes are browser-native. Light mode, dark mode, and high-contrast mode are all
          handled via CSS media queries baked into the token definitions — no JavaScript, no React
          context, no hydration mismatch. The browser resolves the correct theme before first paint.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Supported Styling Model</h2>
        <p className="md-p">
          matix/ui deliberately uses one visual customization system. Choose documented component
          props and variants, apply a matix or custom StyleX theme, or use the typed{' '}
          <code className="md-inline-code">sx</code> prop for a per-instance override.
        </p>
        <p className="md-p">
          Styled component roots do not expose <code className="md-inline-code">className</code> as
          a general styling escape hatch. Generated classes, internal selectors, undocumented CSS
          variables, and DOM structure are not stable override targets. Plain CSS, CSS Modules, and
          Tailwind are therefore not supported component-styling paths. Unstyled composition
          primitives may still forward native classes when matix does not own their appearance.
        </p>
        <p className="md-p">
          Default components use matix's precompiled styles. Configure the StyleX compiler in your
          application only when authoring custom themes or{' '}
          <code className="md-inline-code">sx</code> styles. For surrounding application layout, use
          a wrapper or an <code className="md-inline-code">sx</code> layout rule on the component.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">How It Works</h2>
        <p className="md-p">
          All color tokens are defined with{' '}
          <code className="md-inline-code">stylex.defineVars()</code> in{' '}
          <code className="md-inline-code">@matix/tokens</code>. Each token has three values:
        </p>
        <ul className="md-ul">
          <li className="md-li">
            <strong>default</strong> — used in light mode
          </li>
          <li className="md-li">
            <strong>
              <code className="md-inline-code">@media (prefers-color-scheme: dark)</code>
            </strong>{' '}
            — used when the OS is in dark mode
          </li>
          <li className="md-li">
            <strong>
              <code className="md-inline-code">@media (forced-colors: active)</code>
            </strong>{' '}
            — used in Windows High Contrast Mode, mapped to system colors
          </li>
        </ul>

        <CodeBlock>{`// @matix/tokens — colors.stylex.ts (abbreviated)
import * as stylex from '@stylexjs/stylex';

const DARK = '@media (prefers-color-scheme: dark)';
const HC   = '@media (forced-colors: active)';

export const colors = stylex.defineVars({
  bgBase:       { default: '#ffffff', [DARK]: '#09090b', [HC]: 'Canvas'      },
  fgBase:       { default: '#09090b', [DARK]: '#fafafa', [HC]: 'CanvasText'  },
  primary:       { default: '#18181b', [DARK]: '#fafafa', [HC]: 'Highlight'   },
  onPrimary:     { default: '#fafafa', [DARK]: '#18181b', [HC]: 'HighlightText'},
  border:       { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'CanvasText'  },
  destructive:  { default: '#ef4444', [DARK]: '#dc2626', [HC]: 'LinkText'    },
  // ... all color tokens follow this shape
});
`}</CodeBlock>

        <p className="md-p">
          StyleX compiles these into nested <code className="md-inline-code">@media</code> rules
          inside the <code className="md-inline-code">:root</code> declaration. No JavaScript runs.
          No context reads happen. The browser does all the work.
        </p>

        <p className="md-p">
          Non-color tokens (spacing, radii, typography, motion, z-index) use{' '}
          <code className="md-inline-code">stylex.defineConsts()</code> and are inlined at compile
          time — they compile away entirely and add zero CSS variables.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Seeds and Derived Tokens</h2>
        <p className="md-p">
          Each color family grows from one seed. The seeds live in{' '}
          <code className="md-inline-code">@matix/tokens/seeds.stylex</code> — one each for{' '}
          <code className="md-inline-code">primary</code>,{' '}
          <code className="md-inline-code">destructive</code>,{' '}
          <code className="md-inline-code">success</code>,{' '}
          <code className="md-inline-code">warning</code> and{' '}
          <code className="md-inline-code">info</code>. Every other token in a family is a{' '}
          <code className="md-inline-code">color-mix()</code> over its seed variable, so overriding
          the seed recolors the family and the browser does the arithmetic at paint time.
        </p>

        <CodeBlock>{`import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matix/tokens/seeds.stylex';

// One value. Hover, active, the tinted soft background and the text
// that sits on the fill all follow.
export const blueTheme = stylex.createTheme(seeds, {
  primary: '#2563eb',
});
`}</CodeBlock>

        <p className="md-p">
          Two decisions can't be expressed as a plain mix, so the tokens read the seed's own OKLab
          lightness with relative color syntax:
        </p>
        <ul className="md-ul">
          <li className="md-li">
            <strong>Hover direction.</strong> A fill gains contrast against the page by darkening in
            light appearance and lightening in dark — except near the extremes, where it can only
            move one way. A near-black primary lightens on hover in both appearances.
          </li>
          <li className="md-li">
            <strong>On-color.</strong> <code className="md-inline-code">onPrimary</code> and{' '}
            <code className="md-inline-code">onDestructive</code> flip between near-white and
            near-black at the lightness where black text overtakes white, so a seed override can't
            leave pale text on a pale fill.
          </li>
        </ul>

        <CodeBlock>{`// colors.stylex.ts — how a derived token is written
primaryHover: {
  default: {
    // Literal fallback first, for browsers without relative color syntax.
    default: '#2f2f32',
    [RCS]: \`color-mix(in oklab, \${seeds.primary} 88%,
      oklch(from \${seeds.primary} clamp(0, (0.35 - l) * infinity, 1) 0 h))\`,
  },
  // ... [DARK] branch, then [HC]
},
`}</CodeBlock>

        <p className="md-p">
          Mixes interpolate in <code className="md-inline-code">oklab</code>, never{' '}
          <code className="md-inline-code">oklch</code>. OKLCH interpolates the hue channel, so an
          anchor with any chroma at all pulls the seed's hue toward its own — a lime seed mixed into
          zinc-950 lands on teal. OKLab scales the a/b pair and preserves hue.
        </p>

        <p className="md-p">
          Pin a derived token whenever the design wants a specific value. A pin always wins over the
          derivation.
        </p>

        <h3 className="md-h3">The primary scale</h3>
        <p className="md-p">
          Themes that expose a primary control also emit a Tailwind-shaped ramp from the same seed,
          as <code className="md-inline-code">--mtx-primary-50</code> through{' '}
          <code className="md-inline-code">--mtx-primary-950</code>. Step 500 is the seed itself,
          and 50 is always the lightest step whatever the seed's lightness. No component reads these
          — they exist so app code can reach the user's primary at a specific tint.
        </p>

        <CodeBlock>{`.callout {
  background: var(--mtx-primary-50);
  border-left: 3px solid var(--mtx-primary-500);
  color: var(--mtx-primary-900);
}
`}</CodeBlock>

        <p className="md-p">
          Derived tokens need <code className="md-inline-code">color-mix()</code> and relative color
          syntax: Chrome 119, Safari 16.4, Firefox 128 and up. Tokens using relative color syntax
          carry an <code className="md-inline-code">@supports</code> fallback, so older browsers get
          the stock ramp rather than a broken one.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Creating a Custom Theme</h2>
        <p className="md-p">
          Use <code className="md-inline-code">stylex.createTheme()</code> to override any subset of
          the color tokens. Unspecified tokens fall back to their defaults.
        </p>

        <CodeBlock>{`// brand-theme.stylex.ts
// NOTE: createTheme() calls must be in .stylex.ts files.
// The StyleX compiler requires static analysis of these files.
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

export const brandTheme = stylex.createTheme(colors, {
  primary:        '#6366f1',  // Indigo 500
  onPrimary:      '#ffffff',
  primaryHover:   '#4f46e5',  // Indigo 600
  primaryActive:  '#4338ca',  // Indigo 700
  primaryActive:  '#4338ca',
  bgSubtle:      '#f5f3ff',  // Indigo 50
  bgMuted:       '#ede9fe',  // Indigo 100
  borderFocus:   '#6366f1',
  // All other tokens keep their defaults
});
`}</CodeBlock>

        <p className="md-p">Apply the theme by spreading it onto any wrapping element:</p>

        <CodeBlock>{`// app/layout.tsx (Next.js App Router)
import '@matix/components/globals.css';
import * as stylex from '@stylexjs/stylex';
import { brandTheme } from '../tokens/brand-theme.stylex';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body {...stylex.props(brandTheme)}>
        {children}
      </body>
    </html>
  );
}
`}</CodeBlock>

        <p className="md-p">
          The theme applies to all matix/ui components inside the wrapped element. You can nest
          themes to scope them to specific subtrees.
        </p>

        <CodeBlock>{`// Scoping a theme to a specific section of the UI
import * as stylex from '@stylexjs/stylex';
import { brandTheme } from './brand-theme.stylex';

export function MarketingSection({ children }: { children: React.ReactNode }) {
  return (
    <section {...stylex.props(brandTheme)}>
      {children}
    </section>
  );
}
`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Manual Dark Mode Toggle</h2>
        <p className="md-p">
          By default, matix/ui follows the OS{' '}
          <code className="md-inline-code">prefers-color-scheme</code> setting automatically via
          CSS. If your product needs a manual dark mode toggle (e.g., a button in the UI that lets
          users override the OS setting), create a theme that replaces the light-mode values with
          the dark-mode values:
        </p>

        <CodeBlock>{`// tokens/force-dark.stylex.ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

/**
 * Applies dark mode regardless of OS preference.
 * Apply this theme when the user has manually selected dark mode.
 */
export const forceDark = stylex.createTheme(colors, {
  bgBase:       '#09090b',
  bgSubtle:     '#18181b',
  bgMuted:      '#27272a',
  bgInverse:    '#fafafa',
  fgBase:       '#fafafa',
  fgSubtle:     '#a1a1aa',
  fgMuted:      '#71717a',
  fgInverse:    '#09090b',
  primary:       '#fafafa',
  onPrimary:     '#18181b',
  primaryHover:  '#e4e4e7',
  primaryActive: '#d4d4d8',
  border:       '#27272a',
  borderSubtle: '#18181b',
  borderFocus:  '#fafafa',
  overlay:      'rgba(0,0,0,0.7)',
});
`}</CodeBlock>

        <CodeBlock>{`// components/theme-provider.tsx
'use client';

import { useState } from 'react';
import * as stylex from '@stylexjs/stylex';
import { forceDark } from '../tokens/force-dark.stylex';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  return (
    <div {...stylex.props(isDark && forceDark)}>
      <button onClick={() => setIsDark((d) => !d)}>
        Toggle {isDark ? 'light' : 'dark'} mode
      </button>
      {children}
    </div>
  );
}
`}</CodeBlock>

        <p className="md-p">
          When <code className="md-inline-code">isDark</code> is{' '}
          <code className="md-inline-code">false</code>, the element has no theme applied and CSS
          media queries determine the color scheme as usual. When{' '}
          <code className="md-inline-code">isDark</code> is{' '}
          <code className="md-inline-code">true</code>, the{' '}
          <code className="md-inline-code">forceDark</code> theme overrides all color tokens to dark
          values — even on a light-mode OS.
        </p>

        <p className="md-p">
          To persist the user's preference, write it to{' '}
          <code className="md-inline-code">localStorage</code> and initialize from it:
        </p>

        <CodeBlock>{`// components/theme-provider.tsx (with persistence)
'use client';

import { useState, useEffect } from 'react';
import * as stylex from '@stylexjs/stylex';
import { forceDark } from '../tokens/force-dark.stylex';

type ColorScheme = 'system' | 'dark' | 'light';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [scheme, setScheme] = useState<ColorScheme>('system');

  useEffect(() => {
    const saved = localStorage.getItem('color-scheme') as ColorScheme | null;
    if (saved) setScheme(saved);
  }, []);

  function toggle() {
    const next: ColorScheme =
      scheme === 'system' ? 'dark' : scheme === 'dark' ? 'light' : 'system';
    setScheme(next);
    localStorage.setItem('color-scheme', next);
  }

  return (
    <div {...stylex.props(scheme === 'dark' && forceDark)}>
      <button onClick={toggle}>
        Mode: {scheme}
      </button>
      {children}
    </div>
  );
}
`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Brand Token Customization</h2>
        <p className="md-p">
          The token shape in <code className="md-inline-code">@matix/tokens</code> is intentionally
          minimal. Every token that varies between light and dark mode is a{' '}
          <code className="md-inline-code">defineVars</code> CSS variable. All you need to do to
          apply a brand color is override <code className="md-inline-code">primary</code>,{' '}
          <code className="md-inline-code">onPrimary</code>,{' '}
          <code className="md-inline-code">primaryHover</code>, and{' '}
          <code className="md-inline-code">primaryActive</code>.
        </p>

        <CodeBlock>{`// Example: Violet brand
export const violetTheme = stylex.createTheme(colors, {
  primary:        '#7c3aed',  // Violet 600
  onPrimary:      '#ffffff',
  primaryHover:   '#6d28d9',  // Violet 700
  primaryActive:  '#5b21b6',  // Violet 800
  bgSubtle:      '#f5f3ff',  // Violet 50
  bgMuted:       '#ede9fe',  // Violet 100
  borderFocus:   '#7c3aed',
});

// Example: Rose brand
export const roseTheme = stylex.createTheme(colors, {
  primary:        '#e11d48',  // Rose 600
  onPrimary:      '#ffffff',
  primaryHover:   '#be123c',  // Rose 700
  primaryActive:  '#9f1239',  // Rose 800
  bgSubtle:      '#fff1f2',  // Rose 50
  bgMuted:       '#ffe4e6',  // Rose 100
  borderFocus:   '#e11d48',
});
`}</CodeBlock>

        <p className="md-p">
          Because these are CSS variables scoped to a DOM element, you can even apply different
          themes to different parts of the same page:
        </p>

        <CodeBlock>{`// Two themed sections on the same page
<div {...stylex.props(violetTheme)}>
  <Button variant="solid">Primary action</Button>   {/* violet */}
</div>

<div {...stylex.props(roseTheme)}>
  <Button variant="solid">Danger action</Button>    {/* rose */}
</div>
`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">High-Contrast Mode</h2>
        <p className="md-p">
          matix/ui's color tokens handle Windows High Contrast Mode automatically via the{' '}
          <code className="md-inline-code">forced-colors: active</code> media query. Every token
          maps to a semantic system color:
        </p>

        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Token category</Table.Header>
                <Table.Header>System color used</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Cell>Backgrounds</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">Canvas</code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Text / foregrounds</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">CanvasText</code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Muted text</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">GrayText</code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Focus rings / primary</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">Highlight</code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Primary text</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">HighlightText</code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Borders</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">CanvasText</code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Semantic: destructive, success, warning, info</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">LinkText</code>
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>

        <p className="md-p">
          When a user has forced colors enabled, the browser forces all CSS properties that use
          these system colors to the user's chosen high-contrast palette — no additional
          configuration required. matix/ui components will be readable and usable in all Windows
          High Contrast themes out of the box.
        </p>

        <p className="md-p">
          If you create a custom theme with <code className="md-inline-code">createTheme()</code>,
          include the <code className="md-inline-code">forced-colors</code> overrides:
        </p>

        <CodeBlock>{`// brand-theme.stylex.ts — with forced-colors support
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

const HC = '@media (forced-colors: active)';

export const brandTheme = stylex.createTheme(colors, {
  primary:      { default: '#6366f1', [HC]: 'Highlight'     },
  onPrimary:    { default: '#ffffff', [HC]: 'HighlightText'  },
  primaryHover: { default: '#4f46e5', [HC]: 'Highlight'      },
  borderFocus: { default: '#6366f1', [HC]: 'Highlight'      },
  bgSubtle:    { default: '#f5f3ff', [HC]: 'Canvas'         },
  bgMuted:     { default: '#ede9fe', [HC]: 'Canvas'         },
});
`}</CodeBlock>

        <p className="md-p">
          Without the <code className="md-inline-code">forced-colors</code> overrides, high-contrast
          mode still works (the browser overrides any non-system color), but including explicit
          mappings ensures your theme is intentional rather than letting the browser guess.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Important Constraints</h2>
        <ul className="md-ul">
          <li className="md-li">
            <strong>
              <code className="md-inline-code">createTheme()</code> calls must be in{' '}
              <code className="md-inline-code">.stylex.ts</code> files.
            </strong>{' '}
            The StyleX compiler requires static analysis of theme definitions. If you put a{' '}
            <code className="md-inline-code">createTheme()</code> call in a regular{' '}
            <code className="md-inline-code">.ts</code> or{' '}
            <code className="md-inline-code">.tsx</code> file, the compiler will not process it
            correctly.
          </li>
          <li className="md-li">
            <strong>Import paths must be exact across package boundaries.</strong> StyleX's static
            analysis is strict. If you import tokens as{' '}
            <code className="md-inline-code">@matix/tokens</code> in one file and as a relative path
            in another, <code className="md-inline-code">createTheme()</code> may not correctly
            associate the theme with the token object.
          </li>
          <li className="md-li">
            <strong>
              Only <code className="md-inline-code">defineVars</code> tokens are themeable.
            </strong>{' '}
            Spacing, radii, typography, motion, and z-index use{' '}
            <code className="md-inline-code">defineConsts</code> and are inlined at compile time.
            You cannot override them with <code className="md-inline-code">createTheme()</code>.
          </li>
        </ul>

        <Separator spacing="xl" />

        <h2 className="md-h2">Summary</h2>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Use case</Table.Header>
                <Table.Header>Solution</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Cell>Follow OS dark mode</Table.Cell>
                <Table.Cell>Nothing — works automatically</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Custom brand colors</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">
                    stylex.createTheme(colors, &#123; primary: '...' &#125;)
                  </code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Manual dark mode toggle</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">forceDark</code> theme applied conditionally
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Scoped theme (one section)</Table.Cell>
                <Table.Cell>Apply theme to a wrapper element, not the root</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>High-contrast mode</Table.Cell>
                <Table.Cell>
                  Automatic via <code className="md-inline-code">forced-colors</code> token values
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>
      </div>
    </article>
  );
}
