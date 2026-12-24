---
title: For Platform Teams
description: How to wrap matix/ui components with constrained sx types, lock down tokens, restrict variants, and enforce design system compliance at compile time.
---

matix/ui is designed to be consumed directly by product engineers — but it is equally designed to be wrapped by platform teams building internal design systems on top of it. StyleX's type system makes style governance a **compiler feature, not a code review task.**

This guide covers four patterns that platform teams use to prevent design drift without manual review burden:

1. Constraining the `sx` prop with `StyleXStylesWithout<>`
2. Token lockdown: publishing a fixed theme and blocking ad-hoc overrides
3. Variant restriction: re-exporting components with narrowed variant sets
4. TypeScript `satisfies` audit pattern for codebase-wide compliance

---

## 1. Constraining the `sx` Prop

Every matix/ui component accepts an `sx` prop typed as `StyleXStyles`, which allows overriding any CSS property. When you re-export a component as part of your own design system, you can narrow this type so product engineers can only override what you permit.

### Block specific properties with `StyleXStylesWithout<>`

Use `StyleXStylesWithout<>` to create a denylist. Any property in the type argument becomes a compile-time error if a consumer tries to set it.

```tsx
// packages/design-system/src/button.tsx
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
    color: {};
    backgroundColor: {};
    borderColor: {};
    borderRadius: {};
    fontFamily: {};
    fontSize: {};
    fontWeight: {};
    boxShadow: {};
  }>;
}

const variantMap = {
  primary:   'solid',
  secondary: 'outline',
  danger:    'destructive',
} as const satisfies Record<DSButtonProps['variant'], 'solid' | 'outline' | 'destructive'>;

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
```

With this wrapper in place, product engineers import `Button` from your design system package, never from `@matixui/components/button` directly. If they try to write:

```tsx
// This is a compile-time error — not a runtime surprise or a lint rule
<Button sx={stylex.create({ x: { backgroundColor: 'red' } }).x}>
  Click
</Button>
// Error: Type '{ backgroundColor: string }' is not assignable to
// type 'StyleXStylesWithout<{ backgroundColor: {}; ... }>'
```

### Allow only specific properties with `StyleXStyles<>`

For tighter control, use an allowlist instead. Only the properties you enumerate can be set — everything else is blocked.

```tsx
import type { StyleXStyles } from '@stylexjs/stylex';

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
```

This is the strictest mode — a product engineer can adjust the card's external spacing to fit their layout, but cannot touch any visual property.

---

## 2. Token Lockdown

By default, any consumer with access to `@matixui/tokens` and `stylex.createTheme()` can create an ad-hoc theme override. Platform teams often want to publish a single, approved theme and prevent product teams from creating their own.

### Step 1: Create and publish your fixed theme

```tsx
// packages/design-system/src/tokens/brand-theme.stylex.ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

const DARK = '@media (prefers-color-scheme: dark)';

/**
 * The official brand theme. Product teams apply this at the app root.
 * Do not create additional themes — use this one.
 */
export const brandTheme = stylex.createTheme(colors, {
  primary:        '#6366f1',  // Indigo 500
  onPrimary:      '#ffffff',
  primaryHover:   '#4f46e5',  // Indigo 600
  primaryActive:  '#4338ca',  // Indigo 700
  borderFocus:    '#6366f1',
  // A plain value also applies in dark mode, so these need a dark value.
  bgSubtle: { default: '#f5f3ff', [DARK]: '#1e1b4b' },  // Violet 50, Indigo 950
  bgMuted:  { default: '#ede9fe', [DARK]: '#312e81' },  // Violet 100, Indigo 900
  fgBase:   { default: '#1e1b4b', [DARK]: '#e0e7ff' },  // Indigo 950, Indigo 100
});
```

### Step 2: Apply it once at the app root

```tsx
// apps/my-product/src/app/layout.tsx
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
```

### Step 3: Block direct imports from @matixui/tokens in product code

Add an ESLint rule (or use a module boundary tool) to prevent product engineers from importing `@matixui/tokens` directly. This ensures all theme customization goes through your design system package.

```tsx
// eslint.config.js (in your product app or monorepo)
export default [
  {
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
  },
];
```

---

## 3. Variant Restriction

matix/ui's `Button` ships six variants: `solid`, `outline`, `ghost`, `soft`, `link`, and `destructive`. Your design system might only sanction three of these. Re-exporting with a narrowed type is all you need.

```tsx
// packages/design-system/src/button.tsx
import { Button as MatixButton } from '@matixui/components/button';
import type { StyleXStylesWithout } from '@stylexjs/stylex';

// Only three variants are part of our design language.
// 'ghost', 'soft', and 'link' are not sanctioned for product use.
type DSVariant = 'primary' | 'secondary' | 'danger';
type DSSize = 'sm' | 'md';  // 'xs' and 'lg' excluded

const variantMap: Record<DSVariant, 'solid' | 'outline' | 'destructive'> = {
  primary:   'solid',
  secondary: 'outline',
  danger:    'destructive',
};

interface DSButtonProps {
  variant: DSVariant;
  size?: DSSize;
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  sx?: StyleXStylesWithout<{
    color: {};
    backgroundColor: {};
    borderRadius: {};
    fontSize: {};
    fontWeight: {};
  }>;
}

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
```

Now if a product engineer writes `variant="ghost"`, they get a TypeScript error immediately — before any code review, before any CI run.

---

## 4. TypeScript `satisfies` Audit Pattern

The `satisfies` operator (TypeScript 4.9+) lets you audit that a value conforms to a type without widening it. Combined with StyleX types, this gives you a codebase-wide compliance check.

### Auditing a component's style object

Use `satisfies` to verify that a style object only contains approved properties. If a designer adds an unapproved property to a shared style file, TypeScript will catch it immediately.

```tsx
// packages/design-system/src/tokens/approved-overrides.ts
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
```

```tsx
// In a product component — the satisfies check happens at compile time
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
```

### Auditing a full design system component set

Use a type assertion to verify that all your wrapped components expose exactly the approved prop surface — no more, no fewer.

```tsx
// packages/design-system/src/__tests__/compliance.ts
// This file contains no tests — it is a compile-time audit.
// If TypeScript is happy, the design system API surface is compliant.

import type { ComponentProps } from 'react';
import { Button } from '../button';

type ButtonProps = ComponentProps<typeof Button>;

type ApprovedProps = 'variant' | 'size' | 'disabled' | 'children' | 'onClick' | 'sx';

// Each type is 'never' when the props match the spec.
type Extra = Exclude<keyof ButtonProps, ApprovedProps>;
type Missing = Exclude<ApprovedProps, keyof ButtonProps>;

// If a prop does not match, the error names it.
const _check: [Extra, Missing] extends [never, never] ? true : [Extra, Missing] = true;
```

### Automated audit via tsc

Add this audit file to your CI pipeline. Since it contains only type assertions, it compiles in milliseconds and catches regressions instantly.

```bash
# CI step — runs after build
tsc --noEmit --project packages/design-system/tsconfig.json
# If any satisfies check or type assertion fails, the build fails.
# No runtime cost. No test runner overhead.
```

---

## Full Example: A Complete Platform Button Wrapper

Putting all four patterns together — constrained `sx`, locked tokens, restricted variants, and the satisfies audit:

```tsx
// packages/design-system/src/button.tsx
'use client';

import { Button as MatixButton } from '@matixui/components/button';
import type { StyleXStylesWithout } from '@stylexjs/stylex';

// ── Sanctioned variants only ──────────────────────────────────────────────

type DSVariant = 'primary' | 'secondary' | 'danger';
type DSSize = 'sm' | 'md';

const variantMap = {
  primary:   'solid',
  secondary: 'outline',
  danger:    'destructive',
} as const satisfies Record<DSVariant, 'solid' | 'outline' | 'destructive'>;

// ── Constrained sx type ────────────────────────────────────────────────────

type DSButtonSx = StyleXStylesWithout<{
  color: {};
  backgroundColor: {};
  borderColor: {};
  borderRadius: {};
  fontFamily: {};
  fontSize: {};
  fontWeight: {};
  boxShadow: {};
  outline: {};
  outlineOffset: {};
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
      sx={sx}
      {...props}
    />
  );
}
```

---

## Summary

| Pattern                 | What it prevents                      | How it's enforced              |
| ----------------------- | ------------------------------------- | ------------------------------ |
| `StyleXStylesWithout<>` | Overriding locked visual properties   | TypeScript compile error       |
| Token lockdown          | Ad-hoc `createTheme()` calls          | ESLint `no-restricted-imports` |
| Variant restriction     | Using unsanctioned component variants | TypeScript compile error       |
| `satisfies` audit       | API surface drift over time           | `tsc --noEmit` in CI           |

All four patterns enforce at compile time. No runtime checks, no custom ESLint plugins to maintain, no code review checklists.
