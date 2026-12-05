import { CodeBlock } from '@/components/code-block';
import { Table } from '@matixui/components/table';
import { Separator } from '@matixui/components/separator';

export const metadata = {
  title: 'For Platform Teams — matix/ui',
  description:
    'How to wrap matix/ui components with constrained sx types, lock down tokens, restrict variants, and enforce design system compliance at compile time.',
};

export default function ForPlatformTeamsPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">For Platform Teams</h1>
        <p className="docs-description">
          How to wrap matix/ui components with constrained sx types, lock down tokens, restrict
          variants, and enforce design system compliance at compile time.
        </p>
      </header>

      <div className="md-content">
        <p className="md-p">
          matix/ui is designed to be consumed directly by product engineers — but it is equally
          designed to be wrapped by platform teams building internal design systems on top of it.
          StyleX's type system makes style governance a{' '}
          <strong>compiler feature, not a code review task.</strong>
        </p>
        <p className="md-p">
          This guide covers four patterns that platform teams use to prevent design drift without
          manual review burden:
        </p>
        <ol className="md-ol">
          <li className="md-li">
            Constraining the <code className="md-inline-code">sx</code> prop with{' '}
            <code className="md-inline-code">StyleXStylesWithout&lt;&gt;</code>
          </li>
          <li className="md-li">
            Token lockdown: publishing a fixed theme and blocking ad-hoc overrides
          </li>
          <li className="md-li">
            Variant restriction: re-exporting components with narrowed variant sets
          </li>
          <li className="md-li">
            TypeScript <code className="md-inline-code">satisfies</code> audit pattern for
            codebase-wide compliance
          </li>
        </ol>

        <Separator spacing="xl" />

        <h2 className="md-h2">
          1. Constraining the <code className="md-inline-code">sx</code> Prop
        </h2>
        <p className="md-p">
          Every matix/ui component accepts an <code className="md-inline-code">sx</code> prop typed
          as <code className="md-inline-code">StyleXStyles</code>, which allows overriding any CSS
          property. When you re-export a component as part of your own design system, you can narrow
          this type so product engineers can only override what you permit.
        </p>

        <h3 className="md-h3">
          Block specific properties with{' '}
          <code className="md-inline-code">StyleXStylesWithout&lt;&gt;</code>
        </h3>
        <p className="md-p">
          Use <code className="md-inline-code">StyleXStylesWithout&lt;&gt;</code> to create a
          denylist. Any property in the type argument becomes a compile-time error if a consumer
          tries to set it.
        </p>

        <CodeBlock>{`// packages/design-system/src/button.tsx
import { Button as MatixButton } from '@matixui/components/button';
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
`}</CodeBlock>

        <p className="md-p">
          With this wrapper in place, product engineers import{' '}
          <code className="md-inline-code">Button</code> from your design system package, never from{' '}
          <code className="md-inline-code">@matixui/components/button</code> directly. If they try
          to write:
        </p>

        <CodeBlock>{`// This is a compile-time error — not a runtime surprise or a lint rule
<Button sx={stylex.create({ x: { backgroundColor: 'red' } }).x}>
  Click
</Button>
// Error: Type '{ backgroundColor: string }' is not assignable to
// type 'StyleXStylesWithout<{ backgroundColor: unknown; ... }>'
`}</CodeBlock>

        <h3 className="md-h3">
          Allow only specific properties with{' '}
          <code className="md-inline-code">StyleXStyles&lt;&gt;</code>
        </h3>
        <p className="md-p">
          For tighter control, use an allowlist instead. Only the properties you enumerate can be
          set — everything else is blocked.
        </p>

        <CodeBlock>{`import type { StyleXStyles } from '@stylexjs/stylex';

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
`}</CodeBlock>

        <p className="md-p">
          This is the strictest mode — a product engineer can adjust the card's external spacing to
          fit their layout, but cannot touch any visual property.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">2. Token Lockdown</h2>
        <p className="md-p">
          By default, any consumer with access to{' '}
          <code className="md-inline-code">@matixui/tokens</code> and{' '}
          <code className="md-inline-code">stylex.createTheme()</code> can create an ad-hoc theme
          override. Platform teams often want to publish a single, approved theme and prevent
          product teams from creating their own.
        </p>

        <h3 className="md-h3">Step 1: Create and publish your fixed theme</h3>

        <CodeBlock>{`// packages/design-system/src/tokens/brand-theme.stylex.ts
// NOTE: Must be in a .stylex.ts file — the StyleX compiler requires it.
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

/**
 * The official brand theme. Product teams apply this at the app root.
 * Do not create additional themes — use this one.
 */
export const brandTheme = stylex.createTheme(colors, {
  primary:        '#6366f1',  // Indigo 500
  onPrimary:      '#ffffff',
  primaryHover:   '#4f46e5',  // Indigo 600
  primaryActive:  '#4338ca',  // Indigo 700
  bgBase:        '#ffffff',
  bgSubtle:      '#f5f3ff',  // Indigo 50
  bgMuted:       '#ede9fe',  // Indigo 100
  fgBase:        '#1e1b4b',  // Indigo 950
  borderFocus:   '#6366f1',
});
`}</CodeBlock>

        <h3 className="md-h3">Step 2: Apply it once at the app root</h3>

        <CodeBlock>{`// apps/my-product/src/app/layout.tsx
import '@matixui/components/globals.css';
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
`}</CodeBlock>

        <h3 className="md-h3">Step 3: Block direct imports from @matixui/tokens in product code</h3>
        <p className="md-p">
          Add an ESLint rule (or use a module boundary tool) to prevent product engineers from
          importing <code className="md-inline-code">@matixui/tokens</code> directly. This ensures
          all theme customization goes through your design system package.
        </p>

        <CodeBlock>{`// .eslintrc.js (in your product app or monorepo)
module.exports = {
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        {
          group: ['@matixui/tokens'],
          message:
            'Import tokens from @my-design-system/tokens instead. ' +
            'Direct token access is reserved for the platform team.',
        },
        {
          group: ['@matixui/components/*'],
          message:
            'Import components from @my-design-system/components instead. ' +
            'Direct matix imports bypass design system constraints.',
        },
      ],
    }],
  },
};
`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">3. Variant Restriction</h2>
        <p className="md-p">
          matix/ui's <code className="md-inline-code">Button</code> ships five variants:{' '}
          <code className="md-inline-code">solid</code>,{' '}
          <code className="md-inline-code">outline</code>,{' '}
          <code className="md-inline-code">ghost</code>,{' '}
          <code className="md-inline-code">soft</code>, and{' '}
          <code className="md-inline-code">link</code>. Your design system might only sanction three
          of these. Re-exporting with a narrowed type is all you need.
        </p>

        <CodeBlock>{`// packages/design-system/src/button.tsx
import { Button as MatixButton } from '@matixui/components/button';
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
    color: colors.onDestructive,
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
`}</CodeBlock>

        <p className="md-p">
          Now if a product engineer writes <code className="md-inline-code">variant="ghost"</code>,
          they get a TypeScript error immediately — before any code review, before any CI run.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">
          4. TypeScript <code className="md-inline-code">satisfies</code> Audit Pattern
        </h2>
        <p className="md-p">
          The <code className="md-inline-code">satisfies</code> operator (TypeScript 4.9+) lets you
          audit that a value conforms to a type without widening it. Combined with StyleX types,
          this gives you a codebase-wide compliance check.
        </p>

        <h3 className="md-h3">Auditing a component's style object</h3>
        <p className="md-p">
          Use <code className="md-inline-code">satisfies</code> to verify that a style object only
          contains approved properties. If a designer adds an unapproved property to a shared style
          file, TypeScript will catch it immediately.
        </p>

        <CodeBlock>{`// packages/design-system/src/tokens/approved-overrides.ts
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
`}</CodeBlock>

        <CodeBlock>{`// In a product component — the satisfies check happens at compile time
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
`}</CodeBlock>

        <h3 className="md-h3">Auditing a full design system component set</h3>
        <p className="md-p">
          Use <code className="md-inline-code">satisfies</code> to verify that all your wrapped
          components expose exactly the approved prop surface — no more, no fewer.
        </p>

        <CodeBlock>{`// packages/design-system/src/__tests__/compliance.ts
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
`}</CodeBlock>

        <h3 className="md-h3">Automated audit via tsc</h3>
        <p className="md-p">
          Add this audit file to your CI pipeline. Since it contains only type assertions, it
          compiles in milliseconds and catches regressions instantly.
        </p>

        <CodeBlock>{`# CI step — runs after build
tsc --noEmit --project packages/design-system/tsconfig.json
# If any satisfies check or type assertion fails, the build fails.
# No runtime cost. No test runner overhead.
`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Full Example: A Complete Platform Button Wrapper</h2>
        <p className="md-p">
          Putting all four patterns together — constrained{' '}
          <code className="md-inline-code">sx</code>, locked tokens, restricted variants, and the
          satisfies audit:
        </p>

        <CodeBlock>{`// packages/design-system/src/button.tsx
'use client';

import { Button as MatixButton } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStylesWithout } from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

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
    color:       colors.onDestructive,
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
`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Summary</h2>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Pattern</Table.Header>
                <Table.Header>What it prevents</Table.Header>
                <Table.Header>How it's enforced</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">StyleXStylesWithout&lt;&gt;</code>
                </Table.Cell>
                <Table.Cell>Overriding locked visual properties</Table.Cell>
                <Table.Cell>TypeScript compile error</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Token lockdown</Table.Cell>
                <Table.Cell>
                  Ad-hoc <code className="md-inline-code">createTheme()</code> calls
                </Table.Cell>
                <Table.Cell>
                  ESLint <code className="md-inline-code">no-restricted-imports</code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Variant restriction</Table.Cell>
                <Table.Cell>Using unsanctioned component variants</Table.Cell>
                <Table.Cell>TypeScript compile error</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">satisfies</code> audit
                </Table.Cell>
                <Table.Cell>API surface drift over time</Table.Cell>
                <Table.Cell>
                  <code className="md-inline-code">tsc --noEmit</code> in CI
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>
        <p className="md-p">
          All four patterns enforce at compile time. No runtime checks, no custom ESLint plugins to
          maintain, no code review checklists.
        </p>
      </div>
    </article>
  );
}
