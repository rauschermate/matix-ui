import { CodeBlock } from '@/components/code-block';
import { Table } from '@matixui/components/table';
import { Separator } from '@matixui/components/separator';
import { AppearanceDemo } from './appearance-demo';
import { DynamicSxDemo } from './dynamic-sx-demo';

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
          primitives may still forward native classes when matix does not own their appearance. A
          class that reaches a styled part anyway, from a{' '}
          <code className="md-inline-code">render</code> element or a{' '}
          <code className="md-inline-code">{'{...stylex.props()}'}</code> spread, is added to the
          part&apos;s own classes. It never replaces them, and the matix value wins a conflict.
        </p>
        <p className="md-p">
          Default components use matix's precompiled styles. Configure the StyleX compiler in your
          application only when authoring custom themes or{' '}
          <code className="md-inline-code">sx</code> styles. For surrounding application layout, use
          a wrapper or an <code className="md-inline-code">sx</code> layout rule on the component.
        </p>

        <h3 className="md-h3" id="dynamic-values">
          Dynamic values in sx
        </h3>
        <p className="md-p">
          For a value that you know only at runtime, such as a label color from your data or a
          measured width, pass a StyleX dynamic style to <code className="md-inline-code">sx</code>.
          The component puts the class and the inline value on the same element.
        </p>
        <DynamicSxDemo />

        <Separator spacing="xl" />

        <h2 className="md-h2">How It Works</h2>
        <p className="md-p">
          All color tokens are defined with{' '}
          <code className="md-inline-code">stylex.defineVars()</code> in{' '}
          <code className="md-inline-code">@matixui/tokens</code>. Each token has three values:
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

        <CodeBlock>{`// @matixui/tokens — colors.stylex.ts (abbreviated)
import * as stylex from '@stylexjs/stylex';

const DARK = '@media (prefers-color-scheme: dark)';
const HC   = '@media (forced-colors: active)';

export const colors = stylex.defineVars({
  bgBase:       { default: '#ffffff', [DARK]: '#09090b', [HC]: 'Canvas'     },
  fgBase:       { default: '#09090b', [DARK]: '#fafafa', [HC]: 'CanvasText' },
  border:       { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'CanvasText' },
  borderStrong: { default: '#a1a1aa', [DARK]: '#52525b', [HC]: 'CanvasText' },
  // ... all color tokens follow this shape
});
`}</CodeBlock>

        <p className="md-p">
          StyleX compiles these into nested <code className="md-inline-code">@media</code> rules
          inside the <code className="md-inline-code">:root</code> declaration. No JavaScript runs.
          No context reads happen. The browser does all the work.
        </p>

        <p className="md-p">
          Spacing, radii, typography, shadows, surface, and the chart palette are{' '}
          <code className="md-inline-code">defineVars</code> CSS variables too, so a theme can
          override them. Only motion and z-index use{' '}
          <code className="md-inline-code">stylex.defineConsts()</code>. The compiler inlines them,
          and you cannot theme them.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Seeds and Derived Tokens</h2>
        <p className="md-p">
          Each color family grows from one seed. The seeds live in{' '}
          <code className="md-inline-code">@matixui/tokens/seeds.stylex</code> — one each for{' '}
          <code className="md-inline-code">primary</code>,{' '}
          <code className="md-inline-code">destructive</code>,{' '}
          <code className="md-inline-code">success</code>,{' '}
          <code className="md-inline-code">warning</code> and{' '}
          <code className="md-inline-code">info</code>. Every other token in a family is a{' '}
          <code className="md-inline-code">color-mix()</code> over its seed variable, so overriding
          the seed recolors the family and the browser does the arithmetic at paint time.
        </p>

        <CodeBlock>{`import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matixui/tokens/seeds.stylex';

// One value. Hover, active, the tinted soft background and the text
// that sits on the fill all follow.
export const blueTheme = stylex.createTheme(seeds, {
  primary: '#2563eb',
});
`}</CodeBlock>

        <h3 className="md-h3">Put a seeds theme on html</h3>
        <p className="md-p">
          A seeds theme works only on <code className="md-inline-code">&lt;html&gt;</code>. The
          derived tokens are declared on <code className="md-inline-code">:root</code>, and CSS
          resolves each <code className="md-inline-code">color-mix()</code> once there. A seeds
          theme on <code className="md-inline-code">&lt;body&gt;</code> or on a subtree changes the
          seed variable. It does not change the derived colors. The solid Badge, for example, keeps
          its default color.
        </p>

        <CodeBlock>{`// app/layout.tsx
import * as stylex from '@stylexjs/stylex';
import { blueTheme } from '../tokens/blue-theme.stylex';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" {...stylex.props(blueTheme)}>
      <body>{children}</body>
    </html>
  );
}
`}</CodeBlock>

        <p className="md-p">
          To scope a theme to a subtree, override <code className="md-inline-code">colors</code>{' '}
          (and <code className="md-inline-code">surface</code>, and so on), not{' '}
          <code className="md-inline-code">seeds</code>. The next section shows how. The bundled
          themes contain seeds, so apply them to{' '}
          <code className="md-inline-code">&lt;html&gt;</code> too.
        </p>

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
import { colors } from '@matixui/tokens/colors.stylex';

export const brandTheme = stylex.createTheme(colors, {
  primary:        '#6366f1',  // Indigo 500
  onPrimary:      '#ffffff',
  primaryHover:   '#4f46e5',  // Indigo 600
  primaryActive:  '#4338ca',  // Indigo 700
  bgSubtle:      '#f5f3ff',  // Indigo 50
  bgMuted:       '#ede9fe',  // Indigo 100
  borderFocus:   '#6366f1',
  // All other tokens keep their defaults
});
`}</CodeBlock>

        <p className="md-p">Apply the theme by spreading it onto any wrapping element:</p>

        <CodeBlock>{`// app/layout.tsx (Next.js App Router)
import '@matixui/components/globals.css';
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

        <p className="md-p">
          Overlays do not follow a subtree theme. Dialog, Popover, Menu, Select, Tooltip, Drawer,
          and Toast render in a portal in <code className="md-inline-code">&lt;body&gt;</code>,
          outside the themed subtree. Put an app-wide theme on{' '}
          <code className="md-inline-code">&lt;html&gt;</code>. A{' '}
          <code className="md-inline-code">colors</code> theme also works on{' '}
          <code className="md-inline-code">&lt;body&gt;</code>.
        </p>
        <p className="md-p">
          For a subtree theme, pass <code className="md-inline-code">container</code> to the Portal
          of a Dialog, Popover, Menu, Tooltip, or Drawer. Give it a ref to an element inside the
          themed subtree. Select and Toast have no <code className="md-inline-code">container</code>
          , so they use the page theme.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Manual Dark Mode Toggle</h2>
        <p className="md-p">
          By default, the tokens follow the OS{' '}
          <code className="md-inline-code">prefers-color-scheme</code> setting. For a manual toggle,
          import the appearance stylesheet once, next to the component styles:
        </p>

        <CodeBlock>{`import '@matixui/components/globals.css';
import '@matixui/tokens/appearance.css';
`}</CodeBlock>

        <p className="md-p">
          Then put one class on <code className="md-inline-code">&lt;html&gt;</code>.{' '}
          <code className="md-inline-code">dark</code> forces dark and{' '}
          <code className="md-inline-code">light</code> forces light. With neither class, the tokens
          follow the OS. The attribute{' '}
          <code className="md-inline-code">data-appearance=&quot;dark&quot;</code> or{' '}
          <code className="md-inline-code">&quot;light&quot;</code> works the same way.
        </p>
        <p className="md-p">
          Every token with a dark branch follows the class. Dialogs, popovers, menus, toasts, and
          tooltips render in a portal inside <code className="md-inline-code">&lt;body&gt;</code>,
          so they follow the class on <code className="md-inline-code">&lt;html&gt;</code> too. A
          script compiles the stylesheet from the token sources, so its values cannot drift from the
          tokens. Forced-colors mode still wins over the class.
        </p>
        <p className="md-p">
          The class also works on a subtree. The preview below puts{' '}
          <code className="md-inline-code">light</code> on one wrapper and{' '}
          <code className="md-inline-code">dark</code> on the other:
        </p>

        <AppearanceDemo />

        <h3 className="md-h3">Tokens with a dark branch</h3>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Group</Table.Header>
                <Table.Header>Dark branch</Table.Header>
                <Table.Header>Same in light and dark</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">seeds</code>
                </Table.Cell>
                <Table.Cell>All five</Table.Cell>
                <Table.Cell>—</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">colors</code>
                </Table.Cell>
                <Table.Cell>
                  All tokens. <code className="md-inline-code">destructive</code>,{' '}
                  <code className="md-inline-code">success</code>,{' '}
                  <code className="md-inline-code">warning</code>, and{' '}
                  <code className="md-inline-code">info</code> read their seed, so they follow it.
                </Table.Cell>
                <Table.Cell>—</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">surface</code>
                </Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">bg</code>,{' '}
                  <code className="md-inline-code">bgSubtle</code>,{' '}
                  <code className="md-inline-code">borderColor</code>
                </Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">blur</code>,{' '}
                  <code className="md-inline-code">borderWidth</code>,{' '}
                  <code className="md-inline-code">shadow</code>,{' '}
                  <code className="md-inline-code">innerGlow</code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">shadows</code>
                </Table.Cell>
                <Table.Cell>
                  All seven, including the <code className="md-inline-code">ring</code> offset
                  colour
                </Table.Cell>
                <Table.Cell>—</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">charts</code>
                </Table.Cell>
                <Table.Cell>All eight series</Table.Cell>
                <Table.Cell>—</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">spacing</code>,{' '}
                  <code className="md-inline-code">radii</code>, typography
                </Table.Cell>
                <Table.Cell>—</Table.Cell>
                <Table.Cell>All tokens</Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>

        <h3 className="md-h3">No flash in Next.js</h3>
        <p className="md-p">
          The class must be on <code className="md-inline-code">&lt;html&gt;</code> before first
          paint. <code className="md-inline-code">next-themes</code> does this: it adds an inline
          script that reads the stored choice, or the OS setting, and sets the class before the page
          renders. You need no client wrapper around the app.
        </p>

        <CodeBlock>{`// app/layout.tsx
import '@matixui/components/globals.css';
import '@matixui/tokens/appearance.css';
import { ThemeProvider } from 'next-themes';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The server HTML has no class. The script adds it before hydration.
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
`}</CodeBlock>

        <CodeBlock>{`// components/appearance-toggle.tsx
'use client';

import { useTheme } from 'next-themes';
import { Button } from '@matixui/components/button';

export function AppearanceToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button variant="ghost" onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
      Toggle appearance
    </Button>
  );
}
`}</CodeBlock>

        <p className="md-p">
          Without <code className="md-inline-code">next-themes</code>, write the same script
          yourself. Keep it inline in <code className="md-inline-code">&lt;head&gt;</code>, so it
          runs before first paint:
        </p>

        <CodeBlock>{`// app/layout.tsx
const appearanceScript = \`try {
  var a = localStorage.getItem('appearance');
  if (a === 'dark' || a === 'light') document.documentElement.classList.add(a);
} catch (e) {}\`;

<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: appearanceScript }} />
  </head>
  ...
</html>

// The toggle
function setAppearance(next: 'light' | 'dark') {
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(next);
  localStorage.setItem('appearance', next);
}
`}</CodeBlock>

        <h3 className="md-h3">Themes and a manual toggle</h3>
        <p className="md-p">
          The token half of the bundled themes (Swiss, Modern, Liquid Glass, Skeuomorphic,
          Claymorphic) follows the class. Their <code className="md-inline-code">--mtx-*</code> hook
          stylesheets follow it too.
        </p>
        <p className="md-p">
          A <code className="md-inline-code">[DARK]</code> branch in your own{' '}
          <code className="md-inline-code">createTheme()</code> follows the OS, not the class. For a
          manual toggle, keep the appearance out of the theme. Point the theme at your own CSS
          variables, and set those variables for each appearance in plain CSS:
        </p>

        <CodeBlock>{`// brand-theme.stylex.ts
import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matixui/tokens/seeds.stylex';

export const brandSeeds = stylex.createTheme(seeds, {
  primary: 'var(--brand-primary)',
});
`}</CodeBlock>

        <CodeBlock>{`/* brand.css */
:root,
.light {
  --brand-primary: #4f46e5;
}
.dark {
  --brand-primary: #818cf8;
}
@media (prefers-color-scheme: dark) {
  :root:not(.light) {
    --brand-primary: #818cf8;
  }
}
`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Brand Token Customization</h2>
        <p className="md-p">
          The token shape in <code className="md-inline-code">@matixui/tokens</code> is
          intentionally minimal. Every token that varies between light and dark mode is a{' '}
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
                  <code className="md-inline-code">CanvasText</code>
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
import { colors } from '@matixui/tokens/colors.stylex';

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

        <h3 className="md-h3">More contrast without forced colors</h3>
        <p className="md-p">
          The macOS and iOS &ldquo;Increase contrast&rdquo; setting sets{' '}
          <code className="md-inline-code">prefers-contrast: more</code>, but it does not turn on
          forced colors. These users see your normal theme. To give them more contrast, apply the
          high-contrast theme when the query matches. The theme is light-only and targets 7:1 for
          text.
        </p>

        <CodeBlock>{`import { useSyncExternalStore } from 'react';
import * as stylex from '@stylexjs/stylex';
import { highContrastTokens } from '@matixui/tokens/themes/high-contrast';

const query = '(prefers-contrast: more) and (not (forced-colors: active))';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

export function ContrastRoot({ children }: { children: React.ReactNode }) {
  const more = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
  return <div {...stylex.props(...(more ? highContrastTokens : []))}>{children}</div>;
}
`}</CodeBlock>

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
            <code className="md-inline-code">@matixui/tokens</code> in one file and as a relative
            path in another, <code className="md-inline-code">createTheme()</code> may not correctly
            associate the theme with the token object.
          </li>
          <li className="md-li">
            <strong>
              Only <code className="md-inline-code">defineVars</code> tokens are themeable.
            </strong>{' '}
            Seeds, colors, surface, spacing, radii, typography, shadows, and charts are{' '}
            <code className="md-inline-code">defineVars</code>. Motion and z-index use{' '}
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
                  <code className="md-inline-code">@matixui/tokens/appearance.css</code>, then{' '}
                  <code className="md-inline-code">class=&quot;dark&quot;</code> or{' '}
                  <code className="md-inline-code">class=&quot;light&quot;</code> on{' '}
                  <code className="md-inline-code">&lt;html&gt;</code>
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
