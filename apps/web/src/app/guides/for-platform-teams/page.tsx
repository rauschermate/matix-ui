export const metadata = {
  title: 'For Platform Teams — matix/ui',
  description:
    'How to wrap matix/ui components with constrained sx types, lock down tokens, restrict variants, and enforce design system compliance at compile time.',
};

export default function ForPlatformTeamsPage() {
  return (
    <article className="prose prose-zinc max-w-3xl mx-auto py-12 px-6">
      <h1>For Platform Teams</h1>
      <p>
        matix/ui is designed to be consumed directly by product engineers — but
        it is equally designed to be wrapped by platform teams building internal
        design systems on top of it. StyleX's type system makes style governance
        a <strong>compiler feature, not a code review task.</strong>
      </p>
      <p>
        This guide covers four patterns that platform teams use to prevent
        design drift without manual review burden:
      </p>
      <ol>
        <li>Constraining the <code>sx</code> prop with <code>StyleXStylesWithout&lt;&gt;</code></li>
        <li>Token lockdown: publishing a fixed theme and blocking ad-hoc overrides</li>
        <li>Variant restriction: re-exporting components with narrowed variant sets</li>
        <li>TypeScript <code>satisfies</code> audit pattern for codebase-wide compliance</li>
      </ol>

      <hr />

      <h2>1. Constraining the <code>sx</code> Prop</h2>
      <p>
        Every matix/ui component accepts an <code>sx</code> prop typed as{' '}
        <code>StyleXStyles</code>, which allows overriding any CSS property.
        When you re-export a component as part of your own design system, you
        can narrow this type so product engineers can only override what you
        permit.
      </p>

      <h3>Block specific properties with <code>StyleXStylesWithout&lt;&gt;</code></h3>
      <p>
        Use <code>StyleXStylesWithout&lt;&gt;</code> to create a denylist. Any
        property in the type argument becomes a compile-time error if a consumer
        tries to set it.
      </p>

      <pre><code>{`// packages/design-system/src/button.tsx
import { Button as MatixButton } from '@matix/components/button';
import type { StyleXStylesWithout } from '@stylexjs/stylex';

interface DSButtonProps {
  variant: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md';
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  /**
   * Spacing overrides only. Visual properties are locked by the design system.
   * TypeScript will error at compile time if you try to set color,
   * backgroundColor, borderRadius, or any other locked property.
   */
  sx?: StyleXStylesWithout<{
    color: unknown;
    backgroundColor: unknown;
    borderColor: unknown;
    borderRadius: unknown;
    fontFamily: unknown;
    fontSize: unknown;
    fontWeight: unknown;
    boxShadow: unknown;
  }>;
}

const variantMap = {
  primary:   'solid',
  secondary: 'outline',
  danger:    'solid',
} as const satisfies Record<DSButtonProps['variant'], 'solid' | 'outline'>;

export function Button({ variant, size = 'md', sx, ...props }: DSButtonProps) {
  return (
    <MatixButton
      variant={variantMap[variant]}
      size={size}
      sx={sx}
      {...props}
    />
  );
}
`}</code></pre>

      <p>
        With this wrapper in place, product engineers import{' '}
        <code>Button</code> from your design system package, never from{' '}
        <code>@matix/components/button</code> directly. If they try to write:
      </p>

      <pre><code>{`// This is a compile-time error — not a runtime surprise or a lint rule
<Button sx={stylex.create({ x: { backgroundColor: 'red' } }).x}>
  Click
</Button>
// Error: Type '{ backgroundColor: string }' is not assignable to
// type 'StyleXStylesWithout<{ backgroundColor: unknown; ... }>'
`}</code></pre>

      <h3>Allow only specific properties with <code>StyleXStyles&lt;&gt;</code></h3>
      <p>
        For tighter control, use an allowlist instead. Only the properties you
        enumerate can be set — everything else is blocked.
      </p>

      <pre><code>{`import type { StyleXStyles } from '@stylexjs/stylex';

interface DSCardProps {
  children: React.ReactNode;
  /**
   * Only margin overrides are allowed. Everything else is controlled
   * by the design system.
   */
  sx?: StyleXStyles<{
    marginTop?: string | number;
    marginBottom?: string | number;
    marginInline?: string | number;
    marginBlock?: string | number;
  }>;
}
`}</code></pre>

      <p>
        This is the strictest mode — a product engineer can adjust the card's
        external spacing to fit their layout, but cannot touch any visual
        property.
      </p>

      <hr />

      <h2>2. Token Lockdown</h2>
      <p>
        By default, any consumer with access to <code>@matix/tokens</code> and{' '}
        <code>stylex.createTheme()</code> can create an ad-hoc theme override.
        Platform teams often want to publish a single, approved theme and
        prevent product teams from creating their own.
      </p>

      <h3>Step 1: Create and publish your fixed theme</h3>

      <pre><code>{`// packages/design-system/src/tokens/brand-theme.stylex.ts
// NOTE: Must be in a .stylex.ts file — the StyleX compiler requires it.
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens';

/**
 * The official brand theme. Product teams apply this at the app root.
 * Do not create additional themes — use this one.
 */
export const brandTheme = stylex.createTheme(colors, {
  accent:        '#6366f1',  // Indigo 500
  accentFg:      '#ffffff',
  accentHover:   '#4f46e5',  // Indigo 600
  accentActive:  '#4338ca',  // Indigo 700
  bgBase:        '#ffffff',
  bgSubtle:      '#f5f3ff',  // Indigo 50
  bgMuted:       '#ede9fe',  // Indigo 100
  fgBase:        '#1e1b4b',  // Indigo 950
  borderFocus:   '#6366f1',
});
`}</code></pre>

      <h3>Step 2: Apply it once at the app root</h3>

      <pre><code>{`// apps/my-product/src/app/layout.tsx
import '@matix/components/globals.css';
import * as stylex from '@stylexjs/stylex';
import { brandTheme } from '@my-design-system/tokens/brand-theme.stylex';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body {...stylex.props(brandTheme)}>
        {children}
      </body>
    </html>
  );
}
`}</code></pre>

      <h3>Step 3: Block direct imports from @matix/tokens in product code</h3>
      <p>
        Add an ESLint rule (or use a module boundary tool) to prevent product
        engineers from importing <code>@matix/tokens</code> directly. This
        ensures all theme customization goes through your design system package.
      </p>

      <pre><code>{`// .eslintrc.js (in your product app or monorepo)
module.exports = {
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        {
          group: ['@matix/tokens'],
          message:
            'Import tokens from @my-design-system/tokens instead. ' +
            'Direct token access is reserved for the platform team.',
        },
        {
          group: ['@matix/components/*'],
          message:
            'Import components from @my-design-system/components instead. ' +
            'Direct matix imports bypass design system constraints.',
        },
      ],
    }],
  },
};
`}</code></pre>

      <hr />

      <h2>3. Variant Restriction</h2>
      <p>
        matix/ui's <code>Button</code> ships five variants:{' '}
        <code>solid</code>, <code>outline</code>, <code>ghost</code>,{' '}
        <code>soft</code>, and <code>link</code>. Your design system might only
        sanction three of these. Re-exporting with a narrowed type is all you
        need.
      </p>

      <pre><code>{`// packages/design-system/src/button.tsx
import { Button as MatixButton } from '@matix/components/button';
import type { StyleXStylesWithout } from '@stylexjs/stylex';

// Only three variants are part of our design language.
// 'ghost' and 'soft' are not sanctioned for product use.
type DSVariant = 'primary' | 'secondary' | 'danger';
type DSSize = 'sm' | 'md';  // 'xs' and 'lg' excluded

const variantMap: Record<DSVariant, 'solid' | 'outline'> = {
  primary:   'solid',
  secondary: 'outline',
  danger:    'solid',
};

const dangerSx = stylex.create({
  root: {
    backgroundColor: {
      default: colors.destructive,
      ':hover': '#dc2626',
    },
    color: colors.destructiveFg,
  },
});

interface DSButtonProps {
  variant: DSVariant;
  size?: DSSize;
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  sx?: StyleXStylesWithout<{
    color: unknown;
    backgroundColor: unknown;
    borderRadius: unknown;
    fontSize: unknown;
    fontWeight: unknown;
  }>;
}

export function Button({ variant, size = 'md', sx, ...props }: DSButtonProps) {
  return (
    <MatixButton
      variant={variantMap[variant]}
      size={size}
      sx={[variant === 'danger' ? dangerSx.root : null, sx]}
      {...props}
    />
  );
}
`}</code></pre>

      <p>
        Now if a product engineer writes <code>variant="ghost"</code>, they get
        a TypeScript error immediately — before any code review, before any CI
        run.
      </p>

      <hr />

      <h2>4. TypeScript <code>satisfies</code> Audit Pattern</h2>
      <p>
        The <code>satisfies</code> operator (TypeScript 4.9+) lets you audit
        that a value conforms to a type without widening it. Combined with
        StyleX types, this gives you a codebase-wide compliance check.
      </p>

      <h3>Auditing a component's style object</h3>
      <p>
        Use <code>satisfies</code> to verify that a style object only contains
        approved properties. If a designer adds an unapproved property to a
        shared style file, TypeScript will catch it immediately.
      </p>

      <pre><code>{`// packages/design-system/src/tokens/approved-overrides.ts
import type { StyleXStyles } from '@stylexjs/stylex';

/**
 * The only CSS properties product teams may override via the sx prop.
 * Used with 'satisfies' to audit compliance.
 */
export type ApprovedOverrides = StyleXStyles<{
  marginTop?: string | number;
  marginBottom?: string | number;
  marginLeft?: string | number;
  marginRight?: string | number;
  marginInline?: string | number;
  marginBlock?: string | number;
}>;
`}</code></pre>

      <pre><code>{`// In a product component — the satisfies check happens at compile time
import * as stylex from '@stylexjs/stylex';
import type { ApprovedOverrides } from '@my-design-system/tokens/approved-overrides';

const buttonOverride = stylex.create({
  spaced: {
    marginBlock: '16px',  // OK — in the allowlist
    // backgroundColor: 'red',  // Would error: not in ApprovedOverrides
  },
}) satisfies { spaced: ApprovedOverrides };
//             ^^^^^^^^^^^^^^^^^^^^^^^^^^
// If any property in 'spaced' isn't in ApprovedOverrides,
// TypeScript errors here — at the definition site, not the usage site.
`}</code></pre>

      <h3>Auditing a full design system component set</h3>
      <p>
        Use <code>satisfies</code> to verify that all your wrapped components
        expose exactly the approved prop surface — no more, no fewer.
      </p>

      <pre><code>{`// packages/design-system/src/__tests__/compliance.ts
// This file contains no tests — it is a compile-time audit.
// If TypeScript is happy, the design system API surface is compliant.

import type { ComponentProps } from 'react';
import { Button } from '../button';
import { Badge } from '../badge';
import { Input } from '../input';

// Verify the exported component prop types match our spec.
// 'satisfies' checks without widening — catches extra or missing props.
type ButtonSpec = {
  variant: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md';
  disabled?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
};

type _ButtonCheck = ComponentProps<typeof Button> extends ButtonSpec
  ? ButtonSpec extends ComponentProps<typeof Button>
    ? true  // Types match exactly
    : 'Button has extra props not in spec'
  : 'Button is missing props from spec';

// A simple way to assert this at compile time:
const _check: _ButtonCheck = true;
`}</code></pre>

      <h3>Automated audit via tsc</h3>
      <p>
        Add this audit file to your CI pipeline. Since it contains only type
        assertions, it compiles in milliseconds and catches regressions
        instantly.
      </p>

      <pre><code>{`# CI step — runs after build
tsc --noEmit --project packages/design-system/tsconfig.json
# If any satisfies check or type assertion fails, the build fails.
# No runtime cost. No test runner overhead.
`}</code></pre>

      <hr />

      <h2>Full Example: A Complete Platform Button Wrapper</h2>
      <p>
        Putting all four patterns together — constrained <code>sx</code>,
        locked tokens, restricted variants, and the satisfies audit:
      </p>

      <pre><code>{`// packages/design-system/src/button.tsx
'use client';

import { Button as MatixButton } from '@matix/components/button';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStylesWithout } from '@stylexjs/stylex';
import { colors } from '@matix/tokens';

// ── Sanctioned variants only ──────────────────────────────────────────────

type DSVariant = 'primary' | 'secondary' | 'danger';
type DSSize = 'sm' | 'md';

const variantMap = {
  primary:   'solid',
  secondary: 'outline',
  danger:    'solid',
} as const satisfies Record<DSVariant, 'solid' | 'outline'>;

// ── Danger override styles ─────────────────────────────────────────────────

const dangerStyles = stylex.create({
  root: {
    backgroundColor: {
      default:  colors.destructive,
      ':hover':  '#dc2626',
      ':active': '#b91c1c',
    },
    color:       colors.destructiveFg,
    borderColor: colors.destructive,
  },
});

// ── Constrained sx type ────────────────────────────────────────────────────

type DSButtonSx = StyleXStylesWithout<{
  color: unknown;
  backgroundColor: unknown;
  borderColor: unknown;
  borderRadius: unknown;
  fontFamily: unknown;
  fontSize: unknown;
  fontWeight: unknown;
  boxShadow: unknown;
  outline: unknown;
  outlineOffset: unknown;
}>;

// ── Component ─────────────────────────────────────────────────────────────

export interface DSButtonProps {
  variant: DSVariant;
  size?: DSSize;
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
  /** Spacing overrides only. Visual properties are locked. */
  sx?: DSButtonSx;
}

export function Button({
  variant,
  size = 'md',
  sx,
  ...props
}: DSButtonProps) {
  return (
    <MatixButton
      variant={variantMap[variant]}
      size={size}
      sx={[variant === 'danger' ? dangerStyles.root : null, sx]}
      {...props}
    />
  );
}
`}</code></pre>

      <hr />

      <h2>Summary</h2>
      <table>
        <thead>
          <tr>
            <th>Pattern</th>
            <th>What it prevents</th>
            <th>How it's enforced</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>StyleXStylesWithout&lt;&gt;</code></td>
            <td>Overriding locked visual properties</td>
            <td>TypeScript compile error</td>
          </tr>
          <tr>
            <td>Token lockdown</td>
            <td>Ad-hoc <code>createTheme()</code> calls</td>
            <td>ESLint <code>no-restricted-imports</code></td>
          </tr>
          <tr>
            <td>Variant restriction</td>
            <td>Using unsanctioned component variants</td>
            <td>TypeScript compile error</td>
          </tr>
          <tr>
            <td><code>satisfies</code> audit</td>
            <td>API surface drift over time</td>
            <td><code>tsc --noEmit</code> in CI</td>
          </tr>
        </tbody>
      </table>
      <p>
        All four patterns enforce at compile time. No runtime checks, no custom
        ESLint plugins to maintain, no code review checklists.
      </p>
    </article>
  );
}
