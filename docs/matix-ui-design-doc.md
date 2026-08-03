# matix/ui — Engineering Design Document

**Authors:** Engineering Team
**Status:** Draft v4
**Created:** 2026-03-22
**Updated:** 2026-07-15
**Target:** v0.1.0 alpha

---

## 1. Vision & Goals

matix/ui is a performance-governed, accessible React component library built on Base
UI and StyleX. It aims to deliver compact JavaScript and CSS, polished defaults, and
responsive interactions. Performance leadership is a hypothesis to prove with packed
consumer artifacts and runtime benchmarks, not a claim derived from architecture
alone.

### Design Principles

1. **Performance is a feature, not an afterthought.** Every architectural decision is evaluated against its impact on bundle size, render time, and runtime overhead. We measure, we benchmark, we regress-test.
2. **Compile-time over runtime.** The target npm build extracts StyleX rules ahead of time. Animations use CSS where practical, and tokens are inlined where possible (`defineConsts`). Runtime work must be justified and measured.
3. **Browser-native first.** Color scheme, motion preferences, and forced-colors are handled via CSS media queries rather than JavaScript context. This reduces hydration and first-paint risk; tests must verify the result.
4. **Accessibility is non-negotiable.** Base UI provides the primitive foundation. matix owns composed workflows, chart semantics, focus behavior, theme contrast, keyboard navigation, and screen-reader verification.
5. **Themeable by design.** A single set of design tokens powers light, dark, and high-contrast modes via native CSS media queries. Consumers create custom themes with full type safety via `stylex.createTheme()`.
6. **Own your code.** The target distribution supports both an npm package and a copy-paste registry (like shadcn). Neither path is considered shipped until its packed-consumer or registry acceptance tests pass.

### Non-Goals

- We are not building a general-purpose design system (no layout utilities, no grid system, no typography scale component).
- We are not supporting frameworks other than React (no Vue, Svelte, or Angular).
- We are not building a CSS framework. StyleX is the styling layer; we don't expose utility classes.
- We do not bundle icons. Consumers bring their own icon library.

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         matix/ui monorepo                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  packages/                                                          │
│  ├── @matix/tokens        Design tokens (defineVars, defineConsts)  │
│  ├── @matix/core          Hooks, utilities, animation primitives    │
│  ├── @matix/components    Styled Base UI components                 │
│  ├── @matix/charts        Zero-dependency SVG charts               │
│  └── @matix/cli           Planned registry CLI (currently a stub)   │
│                                                                     │
│  apps/                                                              │
│  ├── web                  Documentation site (Next.js + App Router) │
│  └── registry             Planned component registry API            │
│                                                                     │
│  tooling/                                                           │
│  ├── tsdown.config.ts     Library build configuration               │
│  ├── vitest.config.ts     Test configuration                        │
│  └── benchmarks/          Performance benchmark suite               │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Dependency Graph

```
@matix/tokens          (zero dependencies, pure StyleX vars/consts)
     ↓
@matix/core            (depends on: tokens, react)
     ↓
@matix/components      (depends on: core, tokens, @base-ui-components/react)
     ↓
@matix/charts          (depends on: core, tokens)
```

Each layer depends only on the layers above it. `@matix/tokens` has zero runtime dependencies — it compiles away entirely.

---

## 3. Component Design Rules

These rules govern every component in the library. They exist for long-term consistency, open-source scaling, and performance. Every PR must comply. Exceptions require explicit justification in the PR description.

### 3.1 No Context Unless Strictly Necessary

**Rule:** Components must not use React Context (useContext, createContext) unless there is no alternative.

**Why:** Context creates invisible coupling between components and forces re-renders on all consumers when the context value changes. It also prevents components from being used as React Server Components.

**Allowed:** `useMatixConfig()` is permitted only in overlay/heavy-animation components (Dialog, AlertDialog, Popover, Tooltip, Menu, Toast, Collapsible, Accordion, Drawer, DatePicker, DateRangePicker, NavigationMenu). All other components must not access any context.

> **Amended 2026-07:** Drawer, DatePicker, DateRangePicker, and NavigationMenu were added to the overlay/heavy-animation allowed list. They are genuine overlay surfaces (Drawer is a portal-based dismissible panel; DatePicker and DateRangePicker render popup calendars; NavigationMenu renders an animated popup) and were already consuming `useMatixConfig()` and/or the sanctioned `:is([data-*])` enter/exit pattern in code — the original list simply predated their addition to the library.

### 3.2 No State Unless Required by Base UI

**Rule:** Components must not introduce `useState` or `useReducer` unless the underlying Base UI primitive requires it (e.g., controlled mode) or the component has no Base UI primitive and genuinely needs local state.

**Why:** Every `useState` is a potential re-render trigger. Most matix/ui components are thin wrappers around Base UI — the state lives in Base UI, not in our layer. Adding state in our wrapper means two state systems fighting for control.

**Allowed:** State in custom components with no Base UI primitive (e.g., Toast stack management). Controlled mode wrappers where the consumer explicitly opts in.

### 3.3 No Dynamic Object Allocation in Render Paths

**Rule:** Do not create objects, arrays, or closures inside render functions unless justified. This includes inline style objects, option objects, and callback closures that capture new references every render.

**Why:** New object references trigger downstream re-renders in children that receive them as props. In hot paths (lists, tables, frequently updating UIs), this compounds into measurable jank.

**Patterns to follow:**

```typescript
// ✗ BAD — new object every render
function Button({ size }) {
  const padding = { sm: '6px', md: '8px' }; // allocated every render
  return <button style={{ padding: padding[size] }} />;
}

// ✓ GOOD — static styles via StyleX (compiled away at build time)
const styles = stylex.create({
  sm: { paddingBlock: '6px' },
  md: { paddingBlock: '8px' },
});
function Button({ size }) {
  return <button {...stylex.props(styles[size])} />;
}
```

**Future optimization note (post-v0):** For ultra-hot render paths, consider precomputing static `stylex.props()` calls outside the component body. When the arguments to `stylex.props()` are all static (no conditional styles, no consumer overrides), the result is a fixed className string that can be computed once at module load rather than on every render. This is not required for v0 but should be profiled and applied to components used in tight loops (e.g., table cells, list items).

### 3.4 No Runtime Styling Systems

**Rule:** All library-owned visual styling must go through StyleX. No inline `style`
objects for visual properties, no CSS-in-JS runtime libraries, and no ad hoc
`className` string manipulation inside component implementations.

**Why:** StyleX extracts styles at compile time. Anything that bypasses it adds runtime cost and breaks the atomic CSS model.

**Allowed:** The `style` prop for genuinely dynamic computed values that CSS cannot express (e.g., `transform: translateX(${offset}px)` where `offset` is a JavaScript variable driven by pointer position). These must be documented with a comment explaining why StyleX can't handle the case.

> **Consumer-styling amendment (2026-07):** this rule governs matix's implementation,
> not the consumer's styling system. StyleX remains the typed authoring layer and `sx`
> remains the highest-fidelity override. P0 distribution work will add a root
> `className` escape hatch only after defining reset/base/theme/consumer layer order,
> stable override targets, semantic CSS variables, and precedence. Appending a class
> prop without that cascade contract is not considered an implementation.

### 3.5 Prefer CSS Over JS for All Visual Behavior

**Rule:** If something can be done in CSS, do it in CSS. This includes hover states, focus states, disabled states, color scheme switching, motion preferences, and transitions.

**Why:** CSS runs on the browser's rendering thread, bypassing React's reconciliation entirely. JS-driven visual changes go through React state → virtual DOM diff → DOM update → style recalculation. CSS is always faster.

**Examples:**

| Behavior         | ✗ JS approach                                   | ✓ CSS approach                                                       |
| ---------------- | ----------------------------------------------- | -------------------------------------------------------------------- |
| Hover style      | `onMouseEnter` → `setState` → conditional class | `:hover` pseudo-class in StyleX                                      |
| Dark mode        | React context + conditional styles              | `@media (prefers-color-scheme: dark)` in token `defineVars`          |
| Reduced motion   | `useReducedMotion()` hook → conditional         | `@media (prefers-reduced-motion: reduce)` in animation styles        |
| Focus ring       | `onFocus`/`onBlur` → state                      | `:focus-visible` pseudo-class in StyleX                              |
| Disabled opacity | JS conditional in render                        | Base UI's `data-disabled` + `:is([data-disabled])` or state callback |

### 3.6 Uncontrolled by Default

**Rule:** Components should work out of the box without the consumer managing state. Use Base UI's default uncontrolled behavior. Controlled mode is an opt-in escape hatch.

**Why:** Uncontrolled components require less JavaScript on the consumer side, fewer re-renders, and a simpler API. Most use cases don't need controlled mode.

**Pattern:**

```typescript
// Consumer uses it uncontrolled (simple, zero state management)
<Select defaultValue="apple">
  <Select.Option value="apple">Apple</Select.Option>
  <Select.Option value="banana">Banana</Select.Option>
</Select>

// Consumer opts into controlled when they need it
const [value, setValue] = useState('apple');
<Select value={value} onValueChange={setValue}>
  ...
</Select>
```

### 3.7 Minimal Props Surface

**Rule:** Do not add a prop unless there is a demonstrated use case. Every prop is a maintenance commitment and a decision the consumer must understand.

**Why:** Props accumulate. A component with 30 props is harder to learn, harder to document, harder to test, and harder to optimize than one with 8. StyleX's `sx` prop provides the typed visual override, and the planned root `className` provides ecosystem interoperability; neither justifies adding one-off visual variant props.

### Summary

For quick reference during code review:

| Question                                           | If yes →                                                          | If no →                                  |
| -------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------- |
| Does this component need React Context?            | Justify in PR (overlay components only)                           | Do not add                               |
| Does this component need useState?                 | Justify in PR (must be required by Base UI or genuinely stateful) | Do not add                               |
| Am I creating an object/array/closure in render?   | Move it outside or memoize with justification                     | Good                                     |
| Am I using the `style` prop for visual properties? | Move to StyleX                                                    | Allowed only for dynamic computed values |
| Can this behavior be expressed in CSS?             | Use CSS                                                           | Justify JS approach in comment           |
| Is this component controlled by default?           | Switch to uncontrolled default                                    | Good                                     |
| Am I adding a new prop?                            | Demonstrate the use case                                          | Good                                     |

---

## 4. Package Design

### 4.1 @matix/tokens

The token package defines the entire visual language. All values are consumed by components via StyleX's `defineVars` (themeable) and `defineConsts` (inlined at compile time).

#### File Structure

```
packages/tokens/src/
├── colors.stylex.ts         Color palette (themeable via defineVars)
├── spacing.stylex.ts        Spacing scale (static via defineConsts)
├── radii.stylex.ts          Border radii (static via defineConsts)
├── typography.stylex.ts     Font sizes, weights, line heights (static)
├── shadows.stylex.ts        Elevation shadows (themeable for dark mode)
├── motion.stylex.ts         Duration, easing curves (static)
├── z-index.stylex.ts        Z-index scale (static)
├── themes/
│   └── high-contrast.ts     High-contrast theme override
└── index.ts                 Barrel export
```

#### Token Strategy: defineVars vs defineConsts

> **Amended 2026-06:** the theme system (Liquid Glass, Neumorph, Claymorphic, density
> presets) needs to override spacing, radii, typography, shadows and surface tokens, so
> those are `defineVars` in the implementation. Only `motion` and `z-index` — which no
> theme touches — use `defineConsts` as originally planned.

Performance-critical decision: `defineConsts` values are inlined at compile time — zero CSS variables, zero browser overhead. `defineVars` creates CSS custom properties that can be overridden via `createTheme`.

| Token Category | API            | Rationale                                    |
| -------------- | -------------- | -------------------------------------------- |
| Colors         | `defineVars`   | Must be themeable (light/dark/high-contrast) |
| Shadows        | `defineVars`   | Change between light and dark modes          |
| Spacing        | `defineConsts` | Fixed scale, no reason to theme              |
| Radii          | `defineConsts` | Fixed scale                                  |
| Typography     | `defineConsts` | Fixed scale                                  |
| Motion         | `defineConsts` | Fixed durations and easings                  |
| Z-index        | `defineConsts` | Fixed scale                                  |

This keeps the CSS variable count minimal. Only ~30–40 CSS variables total (colors + shadows), well within the browser performance threshold the StyleX team warns about.

#### Color Tokens — Browser-Native Theming

Colors respond to `prefers-color-scheme` and `forced-colors` via CSS media queries inside the token definitions. No JavaScript, no React context, no hydration mismatch. The browser resolves the correct values before first paint.

```typescript
// colors.stylex.ts
import * as stylex from '@stylexjs/stylex';

const DARK = '@media (prefers-color-scheme: dark)';
const HC = '@media (forced-colors: active)';

export const colors = stylex.defineVars({
  // Backgrounds
  bgBase: { default: '#ffffff', [DARK]: '#09090b', [HC]: 'Canvas' },
  bgSubtle: { default: '#f4f4f5', [DARK]: '#18181b', [HC]: 'Canvas' },
  bgMuted: { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'Canvas' },
  bgInverse: { default: '#09090b', [DARK]: '#fafafa', [HC]: 'Canvas' },

  // Foregrounds
  fgBase: { default: '#09090b', [DARK]: '#fafafa', [HC]: 'CanvasText' },
  fgSubtle: { default: '#3f3f46', [DARK]: '#a1a1aa', [HC]: 'CanvasText' },
  fgMuted: { default: '#71717a', [DARK]: '#71717a', [HC]: 'GrayText' },
  fgInverse: { default: '#fafafa', [DARK]: '#09090b', [HC]: 'Canvas' },

  // Accent
  accent: { default: '#18181b', [DARK]: '#fafafa', [HC]: 'Highlight' },
  accentFg: { default: '#fafafa', [DARK]: '#18181b', [HC]: 'HighlightText' },
  accentHover: { default: '#27272a', [DARK]: '#e4e4e7', [HC]: 'Highlight' },
  accentActive: { default: '#3f3f46', [DARK]: '#d4d4d8', [HC]: 'Highlight' },

  // Semantic
  destructive: { default: '#ef4444', [DARK]: '#dc2626', [HC]: 'LinkText' },
  destructiveFg: { default: '#ffffff', [DARK]: '#ffffff', [HC]: 'HighlightText' },
  success: { default: '#22c55e', [DARK]: '#16a34a', [HC]: 'LinkText' },
  warning: { default: '#f59e0b', [DARK]: '#d97706', [HC]: 'LinkText' },
  info: { default: '#3b82f6', [DARK]: '#2563eb', [HC]: 'LinkText' },

  // Borders
  border: { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'CanvasText' },
  borderSubtle: { default: '#f4f4f5', [DARK]: '#18181b', [HC]: 'CanvasText' },
  borderFocus: { default: '#18181b', [DARK]: '#fafafa', [HC]: 'Highlight' },

  // Overlays
  overlay: { default: 'rgba(0,0,0,0.5)', [DARK]: 'rgba(0,0,0,0.7)', [HC]: 'rgba(0,0,0,0.8)' },
});
```

**How this works at the CSS level:** StyleX compiles the media queries into nested `@media` rules inside the `:root` declaration. The browser evaluates these before rendering — no flash of wrong theme, no JavaScript required.

#### Motion Tokens

```typescript
// motion.stylex.ts
import * as stylex from '@stylexjs/stylex';

export const motion = stylex.defineConsts({
  durationFast: '100ms',
  durationNormal: '150ms',
  durationSlow: '250ms',
  durationSluggish: '400ms',

  easingDefault: 'cubic-bezier(0.16, 1, 0.3, 1)', // ease-out-expo
  easingEmphasis: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // overshoot
  easingDecelerate: 'cubic-bezier(0, 0, 0.2, 1)',
  easingAccelerate: 'cubic-bezier(0.4, 0, 1, 1)',
});
```

#### Custom Theming

Consumers create custom themes via `stylex.createTheme()`:

```typescript
// consumer's brand-theme.ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens';

export const brandTheme = stylex.createTheme(colors, {
  accent:      '#6366f1',
  accentFg:    '#ffffff',
  accentHover: '#4f46e5',
  // ... other overrides — unspecified values fall back to defaults
});

// Usage: wrap any subtree
<div {...stylex.props(brandTheme)}>
  <App />
</div>
```

#### Explicit Dark Mode Override

For consumers who need a manual dark mode toggle (e.g., a toggle button on their site) rather than relying on the OS setting, they create a theme that overrides the light-mode defaults:

```typescript
// consumer's dark-override.ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens';

export const forceDark = stylex.createTheme(colors, {
  bgBase:   '#09090b',
  fgBase:   '#fafafa',
  accent:   '#fafafa',
  accentFg: '#18181b',
  // ... map all colors to their dark values
});

// Apply when user toggles dark mode
<div {...stylex.props(isDark && forceDark)}>
  <App />
</div>
```

This is opt-in. By default, the library simply follows the OS preference via CSS.

### 4.2 @matix/core

Shared hooks, utilities, and the animation system.

#### File Structure

```
packages/core/src/
├── hooks/
│   ├── use-controllable-state.ts  Controlled/uncontrolled state
│   └── use-composed-refs.ts       Merge multiple refs
├── utils/
│   ├── sx.ts                      StyleX ↔ Base UI bridge utilities
│   └── types.ts                   Shared TypeScript types
├── animation/
│   ├── keyframes.ts               StyleX keyframe definitions
│   └── styles.ts                  Reusable animation style presets
├── context/
│   └── matix-provider.tsx         Optional global config provider
└── index.ts
```

> **Note:** No `useMediaQuery` hook. Styling preferences (color scheme, motion, forced-colors) are handled by CSS media queries in the token definitions. If a consumer needs a media query for layout logic (e.g., rendering a different component tree on mobile), that's a consumer-level concern, not a component library concern.

#### MatixProvider (Optional — Overlay Components Only)

The provider is **optional**. Most consumers never need it. It exists only for programmatic overrides that CSS media queries can't handle — specifically, forcing animations off in overlay-heavy applications.

**Only overlay and heavy-animation components read from this provider:** Dialog, AlertDialog, Popover, Tooltip, Menu, Toast, Collapsible, Accordion, Drawer, DatePicker, DateRangePicker, and NavigationMenu. Lightweight components (Button, Checkbox, Input, Switch, etc.) never access the provider — they rely exclusively on the CSS `prefers-reduced-motion` media query for their transitions. This means the vast majority of components have zero React context overhead.

```typescript
// context/matix-provider.tsx
import { createContext, useContext, useMemo, type ReactNode } from 'react';

interface MatixConfig {
  /**
   * Force animations off regardless of OS preference.
   * Default: undefined (defers to prefers-reduced-motion CSS media query).
   */
  animate?: boolean;
}

const MatixContext = createContext<MatixConfig>({});

export function MatixProvider({
  children,
  animate,
}: { children: ReactNode } & MatixConfig) {
  const config = useMemo(() => ({ animate }), [animate]);
  return (
    <MatixContext.Provider value={config}>
      {children}
    </MatixContext.Provider>
  );
}

export const useMatixConfig = () => useContext(MatixContext);
```

Components check the provider **only if they are overlay or heavy-animation components** (Dialog, AlertDialog, Popover, Tooltip, Menu, Toast, Collapsible, Accordion, Drawer, DatePicker, DateRangePicker, NavigationMenu). All other components use CSS-only animation and never call `useMatixConfig()`. Theme mode (light/dark/high-contrast) is handled entirely by CSS — never by the provider.

#### StyleX ↔ Base UI Bridge

Internal utilities that connect StyleX's `stylex.props()` output to Base UI's `className` function pattern.

> **API Visibility:** `sx()` is exported from `@matix/core` for consumer use (e.g., composing styles outside components). `sxState()` and `sxMerge()` are **internal-only** — they are not exported from the public API and should not appear in documentation. They exist to bridge Base UI's state-aware `className` function with StyleX, and they couple the caller to Base UI's state object shape. If Base UI changes its state keys, only our internal code needs to change — not consumer code. Registry users will see these in the source (they own the code), but npm consumers never interact with them.

```typescript
// utils/sx.ts
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';

/**
 * PUBLIC: Convert StyleX styles to a className string.
 * Exported from @matix/core for consumer use.
 */
export function sx(...styles: (StyleXStyles | false | null | undefined)[]): string | undefined {
  return stylex.props(...styles.filter(Boolean)).className ?? undefined;
}

/**
 * INTERNAL: Create a Base UI-compatible className function from StyleX styles.
 * Maps component state to conditional StyleX styles.
 * Not exported from the public API — couples caller to Base UI state shape.
 *
 * Usage (inside matix components only):
 *   <Switch.Thumb className={sxState(styles.thumb, {
 *     checked: styles.thumbChecked,
 *     disabled: styles.thumbDisabled,
 *   })} />
 */
export function sxState<S extends Record<string, boolean>>(
  base: StyleXStyles,
  stateMap: Partial<Record<keyof S, StyleXStyles>>,
): (state: S) => string | undefined {
  return (state: S) => {
    const active = Object.entries(stateMap)
      .filter(([key]) => state[key as keyof S])
      .map(([, style]) => style);
    return sx(base, ...active);
  };
}

/**
 * INTERNAL: Merge StyleX styles with an optional consumer override.
 * Consumer styles always win (StyleX deterministic resolution).
 */
export function sxMerge(internal: StyleXStyles, override?: StyleXStyles): StyleXStyles[] {
  return override ? [internal, override] : [internal];
}
```

The public export from `@matix/core/index.ts` exports only `sx`. Internal utilities are imported directly by component source files via relative paths.

#### Animation System

All animations are CSS-only via `stylex.keyframes()`. Motion preferences are handled natively via `prefers-reduced-motion` media query — no JS involvement for the default case.

```typescript
// animation/keyframes.ts
import * as stylex from '@stylexjs/stylex';

export const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

export const fadeOut = stylex.keyframes({
  from: { opacity: 1 },
  to: { opacity: 0 },
});

export const scaleIn = stylex.keyframes({
  from: { opacity: 0, transform: 'scale(0.95)' },
  to: { opacity: 1, transform: 'scale(1)' },
});

export const slideInFromTop = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(-4px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});

export const slideInFromBottom = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(4px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});
```

```typescript
// animation/styles.ts
import * as stylex from '@stylexjs/stylex';
import { motion } from '@matix/tokens';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

/**
 * Reusable animation presets that respect prefers-reduced-motion natively.
 * No JS check needed — the browser handles it via CSS media query.
 */
export const animationStyles = stylex.create({
  /** Apply to any element that should transition on state change */
  transition: {
    transitionProperty: 'background-color, color, border-color, opacity, box-shadow, transform',
    transitionDuration: {
      default: motion.durationFast,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  /** Apply to elements that fade in on mount */
  fadeIn: {
    animationName: 'fadeIn', // resolved from keyframes
    animationDuration: {
      default: motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingDefault,
    animationFillMode: 'backwards',
  },
});
```

**Programmatic override (overlay components only):** When `MatixProvider` is used with `animate={false}`, overlay components (Dialog, Popover, Menu, Toast, Drawer, DatePicker, DateRangePicker, NavigationMenu, etc.) check this value and skip applying enter/exit animation styles entirely. Lightweight components never check this — they always apply `animationStyles.transition` and let the CSS `prefers-reduced-motion` media query handle the rest.

```typescript
// Inside an OVERLAY component (Dialog, Popover, Menu, Toast, Drawer, DatePicker, DateRangePicker, NavigationMenu, etc.)
const { animate } = useMatixConfig();
const shouldAnimate = animate !== false; // undefined = defer to CSS

<BaseDialog.Content
  {...stylex.props(
    styles.content,
    shouldAnimate && overlayAnimations.popup, // JS gate for enter/exit
  )}
/>

// Inside a LIGHTWEIGHT component (Button, Input, Checkbox, etc.)
// No useMatixConfig() call — CSS handles everything
<BaseButton.Root
  className={(state) =>
    stylex.props(
      styles.base,
      animationStyles.transition, // Always applied — CSS media query handles reduced-motion
    ).className
  }
/>
```

### 4.3 @matix/components

The main component library. Each component wraps a Base UI primitive with StyleX styling.

#### File Structure (per component)

```
packages/components/src/
├── button/
│   ├── button.tsx              Component implementation
│   ├── button.styles.ts        StyleX style definitions
│   ├── button.test.tsx          Unit + accessibility tests
│   ├── button.bench.tsx         Performance benchmark
│   ├── button.mdx              Documentation (content only)
│   └── index.ts                 Public exports
├── dialog/
│   ├── dialog.tsx
│   ├── dialog.styles.ts
│   ├── ...
├── badge/
│   ├── badge.tsx               No "use client" — RSC-safe
│   ├── badge.styles.ts
│   ├── ...
├── [component]/
│   └── ...
└── index.ts                     Barrel (per-component re-exports only)
```

#### Component Categories: Client vs Server

Components are explicitly categorized by whether they require client-side JavaScript. This is not a detail — it's a core architectural decision that affects bundle size for every consumer.

**Server Components (no `"use client"` — zero client JS)**

These render entirely on the server. They ship no JavaScript to the browser.

| Component      | Notes                              |
| -------------- | ---------------------------------- |
| Badge          | Pure styled `<span>`               |
| Separator      | Pure styled `<hr>`                 |
| Card           | Pure styled container              |
| Skeleton       | CSS-only pulse animation           |
| Kbd            | Pure styled `<kbd>`                |
| Code           | Pure styled `<code>`               |
| VisuallyHidden | Pure styled `<span>`               |
| Avatar         | Image with CSS fallback            |
| AlertBanner    | Pure styled container (no dismiss) |
| Table          | Semantic `<table>` with styles     |
| Spinner        | CSS-only rotating SVG              |

**Client Components (require `"use client"`)**

These use hooks, event handlers, or Base UI primitives that require hydration.

| Component                     | Reason                                               |
| ----------------------------- | ---------------------------------------------------- |
| Button                        | Base UI `Button` primitive (keyboard/press handling) |
| Toggle                        | State management                                     |
| Input, Textarea               | Base UI `Input` (focus, validation)                  |
| Checkbox, Switch, RadioGroup  | Base UI primitives (checked state)                   |
| Slider, NumberField           | Base UI primitives (value state)                     |
| Select, Combobox              | Base UI primitives (popup, keyboard nav)             |
| Dialog, AlertDialog           | Base UI primitives (focus trap, portal)              |
| Popover, Tooltip              | Base UI primitives (positioning, portal)             |
| Menu                          | Base UI primitives (keyboard nav, submenus)          |
| Tabs, Accordion, Collapsible  | Base UI primitives (open/close state)                |
| ScrollArea                    | Base UI primitive (scroll tracking)                  |
| Toast                         | Timer, dismiss handling                              |
| Progress                      | Base UI primitive (value tracking)                   |
| Field, Form                   | Validation state                                     |
| All charts (except Sparkline) | ResizeObserver measure, hover tooltip state          |

#### Component Template — Client Component (Lightweight)

Lightweight interactive components use CSS-only animation via `prefers-reduced-motion`. They never access `MatixProvider`.

> **Current/target boundary:** the template below documents the current `sx`-only
> implementation and therefore omits Base UI's `className`. When the P0 cascade
> contract is implemented, templates must accept a root consumer `className`, merge it
> without ad hoc string logic, and preserve `sx` as the typed StyleX override. Do not
> change component signatures before the extracted-CSS layer order is specified and
> tested.

```typescript
// button/button.tsx
'use client';

import { forwardRef } from 'react';
import { Button as BaseButton } from '@base-ui-components/react/button';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './button.styles';

// ── Types ──────────────────────────────────────────────────────────

type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'soft' | 'link';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<BaseButton.Props, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = 'solid', size = 'md', sx: overrideSx, disabled, children, ...props },
    ref
  ) {
    // No useMatixConfig() — animation is pure CSS with prefers-reduced-motion
    return (
      <BaseButton.Root
        ref={ref}
        disabled={disabled}
        className={(state) =>
          stylex.props(
            styles.base,
            styles[variant],
            styles[size],
            animationStyles.transition, // CSS handles reduced-motion natively
            state.disabled && styles.disabled,
            state.focusVisible && styles.focusVisible,
            overrideSx,
          ).className
        }
        {...props}
      >
        {children}
      </BaseButton.Root>
    );
  }
);
```

#### Component Template — Client Component (Overlay / Heavy Animation)

Overlay components are the **only** components that read from `MatixProvider`. They need the JS-level check because their enter/exit animations involve Base UI lifecycle coordination that CSS media queries alone can't fully control.

```typescript
// dialog/dialog.tsx (simplified)
'use client';

import { Dialog as BaseDialog } from '@base-ui-components/react/dialog';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './dialog.styles';

interface DialogContentProps {
  children: React.ReactNode;
  sx?: StyleXStyles;
}

export function DialogContent({ children, sx: overrideSx, ...props }: DialogContentProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <BaseDialog.Portal>
      <BaseDialog.Overlay
        {...stylex.props(
          styles.overlay,
          shouldAnimate && overlayAnimations.backdrop,
        )}
      />
      <BaseDialog.Content
        {...stylex.props(
          styles.content,
          shouldAnimate && overlayAnimations.popup,
          overrideSx,
        )}
        {...props}
      >
        {children}
      </BaseDialog.Content>
    </BaseDialog.Portal>
  );
}
```

#### Component Template — Server Component

```typescript
// badge/badge.tsx
// No "use client" directive — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './badge.styles';

type BadgeVariant = 'solid' | 'outline' | 'soft';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  sx?: StyleXStyles;
}

export function Badge({
  variant = 'soft',
  size = 'md',
  sx: overrideSx,
  children,
}: BadgeProps) {
  return (
    <span
      {...stylex.props(
        styles.base,
        styles[variant],
        styles[size],
        overrideSx,
      )}
    >
      {children}
    </span>
  );
}
```

#### Button Styles (complete example)

```typescript
// button/button.styles.ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens';

export const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: 'inherit',
    fontWeight: 500,
    lineHeight: 1,
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    outline: 'none',
  },

  // ── Variants ──
  solid: {
    backgroundColor: {
      default: colors.accent,
      ':hover': colors.accentHover,
      ':active': colors.accentActive,
    },
    color: colors.accentFg,
  },
  outline: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgBase,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
  },
  ghost: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgBase,
  },
  soft: {
    backgroundColor: {
      default: colors.bgMuted,
      ':hover': colors.bgSubtle,
    },
    color: colors.fgBase,
  },
  link: {
    backgroundColor: 'transparent',
    color: colors.accent,
    paddingBlock: 0,
    paddingInline: 0,
    borderRadius: 0,
    textDecoration: {
      default: 'none',
      ':hover': 'underline',
    },
  },

  // ── Sizes ──
  xs: { paddingBlock: '4px', paddingInline: '8px', fontSize: '12px', borderRadius: '4px' },
  sm: { paddingBlock: '6px', paddingInline: '12px', fontSize: '13px', borderRadius: '5px' },
  md: { paddingBlock: '8px', paddingInline: '16px', fontSize: '14px', borderRadius: '6px' },
  lg: { paddingBlock: '10px', paddingInline: '20px', fontSize: '15px', borderRadius: '8px' },

  // ── States ──
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
  focusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
  },
});
```

### 4.4 @matix/charts

> **Architecture decision record:** `docs/research/charting-library-evaluation.md`
>
> Charts are a custom zero-dependency SVG engine: vendored d3 tick/scale/curve algorithms (see THIRD_PARTY_LICENSES.md), built-in LTTB downsampling (a 100k-point series renders as one pixel-resolution `<path>`), StyleX-token theming (`stroke: var(--token)` cascades through every theme with zero JS), CSS/`prefers-reduced-motion` animations, and real ARIA semantics. Tier 1 ships LineChart, AreaChart, BarChart, Sparkline (Sparkline is a server component). The original uPlot plan was dropped: uPlot excludes animations by design and needs a JS theming bridge — see the evaluation doc for measurements. A canvas tier for the genuinely canvas-bound types (10k+ scatter, dense heatmaps, streaming) is deferred to v2.

> **Motion contract (amended 2026-07):** chart `animate` props apply polished
> CSS entry motion on first render. Data and size updates snap immediately by
> design; charts do not ship a JavaScript path-interpolation runtime. A future
> update-animation API must be opt-in and define interruption, reduced-motion,
> bundle-size, and frame-time behavior before it enters the core package.

The `@matix/charts` package depends on `@matix/tokens` and `@matix/core` but is fully independent of `@matix/components`. It is published as a separate npm package and a separate registry entry.

### 4.5 @matix/cli

Registry-based distribution. Consumers run `npx @matix/cli add button` to copy component source directly into their project.

```
packages/cli/src/
├── commands/
│   ├── init.ts          Initialize matix in a project
│   ├── add.ts           Add a component
│   └── diff.ts          Show changes since last pull
├── registry/
│   ├── fetch.ts         Fetch component from registry
│   ├── resolve.ts       Resolve dependencies between components
│   └── transform.ts     Rewrite imports for target project
├── config/
│   ├── schema.ts        matix.config.ts schema
│   └── detect.ts        Auto-detect project setup
└── index.ts
```

#### Registry Config

```typescript
// matix.config.ts (in consumer's project)
export default {
  /** Where to place components */
  componentsDir: './src/components/ui',
  /** Where to place tokens */
  tokensDir: './src/tokens',
  /** StyleX file extension */
  styleExtension: '.stylex.ts',
};
```

---

## 5. Component Inventory

### Priority 1 — Foundation (Week 1–4)

These are the building blocks that other components depend on.

| Component      | Base UI Primitive | RSC-Safe | Notes                                                                    |
| -------------- | ----------------- | -------- | ------------------------------------------------------------------------ |
| Button         | `Button`          | No       | Variants: solid, outline, ghost, soft, link. Sizes: xs–lg. Icon support. |
| Toggle         | `Toggle`          | No       | Pressed/unpressed states                                                 |
| Separator      | —                 | **Yes**  | Pure StyleX, no Base UI needed                                           |
| Badge          | —                 | **Yes**  | Pure StyleX                                                              |
| Avatar         | —                 | **Yes**  | Image with CSS fallback initials                                         |
| Skeleton       | —                 | **Yes**  | CSS-only pulse animation                                                 |
| Spinner        | —                 | **Yes**  | CSS-only rotating SVG                                                    |
| VisuallyHidden | —                 | **Yes**  | Accessibility utility                                                    |

### Priority 2 — Input & Forms (Week 3–6)

| Component   | Base UI Primitive | RSC-Safe | Notes                                        |
| ----------- | ----------------- | -------- | -------------------------------------------- |
| Input       | `Input`           | No       | Sizes, adornments (prefix/suffix slots)      |
| Textarea    | —                 | No       | Auto-resize variant                          |
| Checkbox    | `Checkbox`        | No       | Indeterminate support                        |
| Switch      | `Switch`          | No       |                                              |
| RadioGroup  | `RadioGroup`      | No       |                                              |
| Slider      | `Slider`          | No       | Range support                                |
| Select      | `Select`          | No       | Single + multi-select, data-driven           |
| Combobox    | `Combobox`        | No       | Autocomplete, async loading                  |
| NumberField | `NumberField`     | No       | Increment/decrement buttons                  |
| Field       | `Field`           | No       | Label, description, error message wrapper    |
| Form        | —                 | No       | Thin wrapper for form validation integration |

### Priority 3 — Overlay & Navigation (Week 5–8)

| Component      | Base UI Primitive | RSC-Safe | Notes                                        |
| -------------- | ----------------- | -------- | -------------------------------------------- |
| Dialog         | `Dialog`          | No       | Modal + non-modal                            |
| AlertDialog    | `AlertDialog`     | No       | Confirmation dialogs                         |
| Popover        | `Popover`         | No       | Positioning, arrow                           |
| Tooltip        | `Tooltip`         | No       | Hover + focus, delay configuration           |
| Menu           | `Menu`            | No       | Context menu, dropdown menu, nested submenus |
| Tabs           | `Tabs`            | No       | Horizontal + vertical                        |
| Accordion      | `Accordion`       | No       | Single + multiple open                       |
| NavigationMenu | —                 | No       | Built from Menu primitives                   |
| Collapsible    | `Collapsible`     | No       | Animated expand/collapse                     |
| ScrollArea     | `ScrollArea`      | No       | Custom scrollbars                            |

### Priority 4 — Feedback & Data Display (Week 7–10)

| Component   | Base UI Primitive | RSC-Safe | Notes                                      |
| ----------- | ----------------- | -------- | ------------------------------------------ |
| Toast       | —                 | No       | Stacking, auto-dismiss, swipe-to-dismiss   |
| Progress    | `Progress`        | No       | Linear bar                                 |
| AlertBanner | `Alert`           | **Yes**  | Info, warning, error, success (no dismiss) |
| Card        | —                 | **Yes**  | Pure StyleX                                |
| Table       | —                 | **Yes**  | Semantic HTML table with StyleX            |
| DataTable   | —                 | No       | Integration point for TanStack Table       |
| Kbd         | —                 | **Yes**  | Keyboard shortcut display                  |
| Code        | —                 | **Yes**  | Inline code styling                        |

### Priority 5 — Charts (Separate Design Doc)

Charts are covered in `matix-charts-design-doc.md`. They are developed independently in `@matix/charts` and do not block the core component library release.

### Parallelization Plan

```
Week 1–2:  @matix/tokens + @matix/core + infrastructure (build, test, CI)
           ↓ unblocks everything below
Week 2–4:  [Team A] Priority 1 components    [Team B] Priority 2 components
Week 4–6:  [Team A] Priority 3 components    [Team B] Priority 2 continued
Week 6–8:  [Team A] Priority 4 components    [Team B] CLI + registry
Week 8–10: [Team A] Documentation site       [Team B] Polish + benchmarks
Week 10+:  Alpha release
```

Teams A and B can work fully in parallel after Week 1 because all components depend only on `@matix/tokens` and `@matix/core`, never on each other.

---

## 6. Build Pipeline

### Library Build (tsdown)

Each package is built independently using tsdown, outputting ESM with TypeScript declarations.

```typescript
// packages/components/tsdown.config.ts
import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    'button/index': 'src/button/index.ts',
    'dialog/index': 'src/dialog/index.ts',
    'select/index': 'src/select/index.ts',
    'badge/index': 'src/badge/index.ts',
    // ... per-component entry points
    index: 'src/index.ts',
  },
  format: 'esm',
  dts: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    '@stylexjs/stylex',
    '@base-ui-components/react',
    '@matix/tokens',
    '@matix/core',
  ],
});
```

### CSS Extraction

StyleX requires a Babel transform to extract CSS. For the npm distribution, the build pipeline:

1. tsdown compiles TypeScript to JavaScript, running the StyleX Babel plugin.
2. The plugin extracts all atomic CSS into a single `globals.css` file.
3. Static declarations are represented by extracted class references. The small
   StyleX runtime may still compose conditional atoms; it does not generate CSS rules
   in the browser.
4. Consumers import the CSS once: `import '@matix/components/globals.css'`.

For the registry distribution, consumers have StyleX configured in their own build, so no pre-extraction is needed — the consumer's build extracts the CSS.

> **Status and acceptance amendment (2026-07):** this is still the target pipeline,
> not the current package behavior. The current tsdown build leaves StyleX calls in
> `dist`, emits no `globals.css`, and emits no declarations. P0 must validate the
> packed artifact in Next.js and Vite before this consumer contract is considered
> shipped.

CSS extraction must also establish the consumer cascade contract:

1. Declare the ordering of reset, matix base styles, matix theme overrides, and
   consumer styles.
2. Document how consumer `className`, `sx`, semantic CSS variables, and dynamic inline
   styles resolve when they target the same property.
3. Publish stable root/slot selectors only where matix is willing to version them.
4. Verify plain CSS, CSS Modules, and Tailwind against the packed package.
5. Measure the complete extracted stylesheet and enforce a hard CSS ceiling before
   the first npm release.

### Package Exports

```jsonc
// packages/components/package.json
{
  "name": "@matix/components",
  "version": "0.1.0",
  "type": "module",
  "sideEffects": ["*.css"],
  "exports": {
    "./button": {
      "import": "./dist/button/index.js",
      "types": "./dist/button/index.d.ts",
    },
    "./badge": {
      "import": "./dist/badge/index.js",
      "types": "./dist/badge/index.d.ts",
    },
    "./dialog": {
      "import": "./dist/dialog/index.js",
      "types": "./dist/dialog/index.d.ts",
    },
    // ... every component
    "./globals.css": "./dist/globals.css",
  },
  "peerDependencies": {
    "react": ">=18",
    "react-dom": ">=18",
    "@stylexjs/stylex": ">=0.10.0",
    "@base-ui-components/react": ">=1.0.0",
  },
}
```

> **Compatibility amendment (2026-07):** the peer ranges above describe intent, not a
> verified matrix. The workspace currently installs Base UI `1.0.0-rc.0` while the
> package declares `>=1.0.0`, advertises React >=18 while CI runs React 19, and accepts
> StyleX `>=0.10.0` while developing against `0.18.x`. P0 must test and constrain these
> ranges, or narrow the advertised compatibility before publication.

### Monorepo Orchestration (Turborepo)

```jsonc
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**"],
      "inputs": ["src/**", "tsdown.config.ts", "package.json"],
    },
    "test": {
      "dependsOn": ["^build"],
    },
    "bench": {
      "dependsOn": ["build"],
    },
    "dev": {
      "cache": false,
      "persistent": true,
    },
    "lint": {},
    "format": {},
  },
}
```

---

## 7. Dev Tooling

| Tool                | Purpose                                                       | Configuration                                 |
| ------------------- | ------------------------------------------------------------- | --------------------------------------------- |
| **Bun**             | Package manager + runtime                                     | `bun.lock`, workspaces in root `package.json` |
| **Turborepo**       | Build orchestration + caching                                 | `turbo.json`                                  |
| **tsdown**          | Library bundling (Rolldown-powered)                           | Per-package `tsdown.config.ts`                |
| **Next.js 15**      | Docs site (App Router + RSC)                                  | `apps/web/next.config.ts`                     |
| **Vitest**          | Unit + integration testing                                    | `vitest.config.ts` at root                    |
| **Oxlint**          | Linting (Rust-native)                                         | `oxlint.config.ts`                            |
| **Oxfmt**           | Formatting (Rust-native)                                      | `oxfmt.config.ts`                             |
| **StyleX**          | Styling (Babel plugin for tsdown, PostCSS plugin for Next.js) | Per-app/package config                        |
| **TypeScript 5.8+** | Type checking                                                 | `tsconfig.json` with isolated declarations    |
| **Changesets**      | Version management + changelogs                               | `.changeset/config.json`                      |
| **GitHub Actions**  | CI/CD                                                         | `.github/workflows/`                          |

### CI Pipeline

```
on: [push, pull_request]

jobs:
  quality:
    - bun install (cached)
    - oxlint .
    - oxfmt --check .
    - tsc --noEmit

  test:
    - vitest run --coverage
    - vitest run --project=benchmarks

  build:
    - turbo build
    - validate bundle sizes (fail if any component > threshold)
    - validate package exports (are-the-types-wrong)

  size:
    - Report per-component bundle size diff vs main branch
    - Block merge if any component exceeds budget
```

### Bundle Size Budgets

> **Amended 2026-07:** budgets recalibrated for 44 component exports and ten chart entry points
> (the original table predates the date pickers, drawer, navigation and pagination components):
> full library < 60 KB, `@matix/core` < 2.5 KB, and `@matix/charts` < 34 KB total. The chart budget includes
> accessible data, deterministic SSR sizing, contextual formatting, stable color
> slots, development validation, categorical fill treatments, and Treemap's
> secondary-value channel across the chart package. The 5 KB per-component and
> per-chart marginal budgets stand, with documented exceptions in
> `scripts/check-bundle-size.mjs`. The size checker also reports each chart's cold import cost.

These budgets cover Matix-owned JavaScript produced by the package build. They are
valuable regression controls, but they exclude peer dependencies and, until the
production StyleX pipeline exists, compiled CSS. They therefore must not be presented
as the complete bundle cost a consumer receives.

| Artifact or scenario                    | Budget (minified + gzipped)                                |
| --------------------------------------- | ---------------------------------------------------------- |
| `@matix/tokens`                         | < 0 KB (compiles away)                                     |
| `@matix/core`                           | < 2.5 KB                                                   |
| Any single component                    | < 5 KB Matix-owned JS (excluding peers and CSS)            |
| `@matix/charts` (per chart)             | < 5 KB marginal; 34 KB package total including engine      |
| Full library (all components)           | < 60 KB Matix-owned JS                                     |
| Compiled CSS for the full component set | Set a hard ceiling before the first publish                |
| Packed consumer scenarios               | Record peers, CSS, and JS; ratchet after a stable baseline |

---

## 8. Performance Benchmarks

Every component has a `.bench.tsx` file that runs in CI.

Charts add focused pure-pipeline benchmarks rather than one nearly identical
React mount benchmark per chart. They cover 100k-point line/area processing,
multi-series shared stack sampling, resize/re-layout, maximum-sample hover,
2,000 bars, and documented-size Sankey/Treemap layouts. CI runs these through
the same base-vs-head ratchet as component benchmarks.

### Philosophy

Static artifact size and runtime performance use different policies. Existing
Matix-owned JavaScript ceilings are hard CI gates because they are deterministic and
already measured. Compiled CSS becomes another hard gate once the production
extraction pipeline establishes its ceiling. Runtime benchmarks use a **ratchet**:
once a baseline is recorded, no PR may materially regress it without explicit
justification. Packed-consumer bundle scenarios remain reported measurements until
their build and dependency baselines are stable enough to ratchet.

### What We Measure

| Metric                                 | Tool                          | Target                                              | Regression Policy                             |
| -------------------------------------- | ----------------------------- | --------------------------------------------------- | --------------------------------------------- |
| Time to first render (single instance) | Vitest + `performance.now()`  | < 1ms                                               | Must not regress > 10% from baseline          |
| Time to render 1000 instances          | Vitest + `performance.now()`  | < 50ms                                              | Must not regress > 10% from baseline          |
| Re-render on prop change               | React DevTools Profiler       | < 0.5ms                                             | Must not regress > 10% from baseline          |
| Compiled CSS (full component import)   | StyleX output analysis        | Hard ceiling set before the first package release   | Blocks CI once the extraction pipeline exists |
| Matix-owned JS (per component)         | tsdown output                 | < 5 KB gzipped                                      | Hard budget; blocks CI                        |
| Packed consumer cold-bundle scenarios  | Next.js/Vite fixture analysis | Report JS, compiled CSS, and library-specific peers | Ratchet after a stable baseline               |
| Interaction to Next Paint (INP)        | Playwright + Web Vitals       | < 50ms                                              | Must not regress > 20% from baseline          |
| Memory allocation per instance         | Chrome DevTools heap snapshot | < 1 KB                                              | Must not regress > 25% from baseline          |

The current Matix-owned JavaScript limits are hard budgets. P0 adds compiled CSS as a
second hard artifact budget. Representative packed-consumer scenarios begin as
reported measurements and become ratcheted gates after the build and dependency
baselines are stable. Runtime metrics continue to use the ratchet model: establish a
baseline, prevent material regression, and tighten it as the implementation improves.

Own-code size, compiled CSS, and consumer scenarios answer different questions; none
is a substitute for the others. Performance leadership claims require the packed
scenarios because those include the CSS and library-specific dependencies delivered
to a real application.

### Benchmark Harness

```typescript
// button/button.bench.tsx
import { describe, bench } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Button } from './button';

describe('Button performance', () => {
  bench('SSR render single', () => {
    renderToString(<Button>Click</Button>);
  });

  bench('SSR render 1000 instances', () => {
    const items = Array.from({ length: 1000 }, (_, i) => (
      <Button key={i}>Button {i}</Button>
    ));
    renderToString(<div>{items}</div>);
  });
});
```

---

## 9. Documentation Architecture

### Content Format

All documentation is authored in MDX files colocated with components. The Next.js docs site collects and renders them.

```
packages/components/src/button/
├── button.tsx
├── button.styles.ts
├── button.mdx          ← documentation lives with the component
└── index.ts
```

#### MDX Structure (per component)

Every component doc follows this template:

```markdown
---
title: Button
description: A clickable element that triggers an action.
source: packages/components/src/button
rsc: false
---

## Import

\`\`\`tsx
import { Button } from '@matix/components/button';
\`\`\`

## Usage

\`\`\`tsx live
<Button variant="solid">Click me</Button>
\`\`\`

## Variants

Buttons come in five visual variants.

\`\`\`tsx live

<div style={{ display: 'flex', gap: 8 }}>
  <Button variant="solid">Solid</Button>
  <Button variant="outline">Outline</Button>
  <Button variant="ghost">Ghost</Button>
  <Button variant="soft">Soft</Button>
  <Button variant="link">Link</Button>
</div>
\`\`\`

## Sizes

\`\`\`tsx live

<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
  <Button size="xs">Extra Small</Button>
  <Button size="sm">Small</Button>
  <Button size="md">Medium</Button>
  <Button size="lg">Large</Button>
</div>
\`\`\`

## Disabled

\`\`\`tsx live
<Button disabled>Disabled</Button>
\`\`\`

## Custom Styles

Use the `sx` prop to override styles. Your styles always win.

\`\`\`tsx live
import \* as stylex from '@stylexjs/stylex';
const override = stylex.create({
custom: { borderRadius: '9999px', paddingInline: '24px' }
});
<Button sx={override.custom}>Pill Button</Button>
\`\`\`

## API Reference

| Prop       | Type                                                  | Default   | Description           |
| ---------- | ----------------------------------------------------- | --------- | --------------------- |
| `variant`  | `'solid' \| 'outline' \| 'ghost' \| 'soft' \| 'link'` | `'solid'` | Visual style          |
| `size`     | `'xs' \| 'sm' \| 'md' \| 'lg'`                        | `'md'`    | Size preset           |
| `disabled` | `boolean`                                             | `false`   | Disables the button   |
| `sx`       | `StyleXStyles`                                        | —         | StyleX style override |

## Accessibility

- Renders a native `<button>` element (or custom element via `render` prop).
- Disabled state sets `aria-disabled` and prevents interaction.
- Focus ring visible on keyboard navigation only (`:focus-visible`).
- Supports all Base UI Button accessibility features.

## Keyboard

| Key     | Action               |
| ------- | -------------------- |
| `Enter` | Activates the button |
| `Space` | Activates the button |
```

### Documentation Site (Next.js App Router)

The docs site runs on Next.js with the App Router. Documentation pages are server components — they render MDX to HTML on the server and ship zero JavaScript for static content. Only interactive code previews hydrate on the client.

#### Site Structure

```
apps/web/
├── src/
│   └── app/
│       ├── layout.tsx              Root layout (fonts, globals.css)
│       ├── page.tsx                Homepage / component gallery
│       ├── docs/
│       │   ├── layout.tsx          Docs layout (sidebar + content)
│       │   └── [slug]/
│       │       └── page.tsx        Dynamic MDX renderer (server component)
│       ├── guides/
│       │   ├── for-platform-teams/
│       │   │   └── page.tsx        Style governance, token lockdown, wrapper patterns
│       │   ├── theming/
│       │   │   └── page.tsx        Custom themes, dark mode toggle, brand tokens
│       │   └── performance/
│       │       └── page.tsx        Virtualization, bundle budgets, profiling
│       └── themes/
│           └── page.tsx            Interactive theme playground
│   ├── components/
│   │   ├── mdx-renderer.tsx        Renders MDX with live code blocks (server)
│   │   ├── component-preview.tsx   Interactive preview (client)
│   │   ├── sidebar.tsx             Navigation sidebar (server)
│   │   └── theme-switcher.tsx      Dark/light toggle (client)
│   └── lib/
│       └── get-docs.ts             Collects MDX from packages at build time
├── next.config.ts
├── postcss.config.js               StyleX PostCSS plugin
└── package.json
```

#### Next.js StyleX Integration

```typescript
// apps/web/next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@matix/tokens', '@matix/core', '@matix/components'],
  // StyleX is handled via PostCSS plugin (officially supported path)
};

export default nextConfig;
```

```javascript
// apps/web/postcss.config.js
module.exports = {
  plugins: {
    '@stylexjs/postcss-plugin': {
      include: [
        'src/**/*.{ts,tsx}',
        // Include matix packages for dev mode
        'node_modules/@matix/**/*.{js,ts,tsx}',
      ],
    },
  },
};
```

#### Live Code Blocks

Code blocks marked with `live` in MDX are rendered as interactive previews. The static MDX is a server component, but each live preview is a small client island:

```typescript
// components/component-preview.tsx
'use client';

import { useState } from 'react';
// Lightweight eval-based renderer — no Sandpack
```

This means a docs page like `/docs/button` ships essentially zero JavaScript except for the interactive previews — the sidebar, prose, API tables, and page shell are all server-rendered.

#### Site Performance Target

- Lighthouse Performance score: 100
- First Contentful Paint: < 0.8s
- Total Blocking Time: 0ms
- Cumulative Layout Shift: 0
- Time to Interactive: < 1.5s on 3G

---

## 10. Distribution

> **Status amendment (2026-07):** both options below describe target distribution
> architecture, not currently shipped installation paths. The npm build still emits
> raw StyleX calls, does not produce the exported `globals.css`, and does not emit
> declarations. The CLI and registry are also stubs. P0.1 in the
> [roadmap](./roadmap.md) defines the packed Next.js/Vite acceptance tests for Option A;
> P2 defines the canonical metadata and implementation sequence for Option B.

### Option A: npm Package

Standard installation:

```bash
bun add @matix/components @matix/tokens @stylexjs/stylex @base-ui-components/react
```

Consumer setup:

```tsx
// app/layout.tsx (Next.js) or root entry
import '@matix/components/globals.css';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

Consumer usage:

```tsx
import { Button } from '@matix/components/button';
import { Badge } from '@matix/components/badge';

export default function Page() {
  return (
    <div>
      <Button variant="solid">Save</Button>
      <Badge variant="soft">New</Badge>
    </div>
  );
}
```

Custom theming:

```tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens';

const brandTheme = stylex.createTheme(colors, {
  accent: '#6366f1',
  accentFg: '#ffffff',
});

// Apply at root — all matix components inside inherit the theme
<div {...stylex.props(brandTheme)}>
  <App />
</div>;
```

### Option B: Registry (Copy-Paste)

Initialize in a project:

```bash
npx @matix/cli init
```

This scaffolds:

- `matix.config.ts` in project root
- Copies `@matix/tokens` source into the configured tokens directory
- Copies `@matix/core` utilities into the project

Add components:

```bash
npx @matix/cli add button
npx @matix/cli add dialog select combobox
```

This copies component source files into the project, rewriting imports to match the local directory structure. The consumer now owns the code and can modify it freely.

```
src/
├── components/
│   └── ui/
│       ├── button/
│       │   ├── button.tsx
│       │   ├── button.styles.ts
│       │   └── index.ts
│       └── dialog/
│           ├── dialog.tsx
│           ├── dialog.styles.ts
│           └── index.ts
├── tokens/
│   ├── colors.stylex.ts
│   ├── spacing.stylex.ts
│   └── ...
└── lib/
    └── matix/
        ├── sx.ts
        └── matix-provider.tsx
```

### Registry API

The registry is a simple HTTP endpoint (deployed as an edge function) that serves component source files.

```
GET /api/registry/components/button
→ {
    files: [
      { path: "button.tsx", content: "..." },
      { path: "button.styles.ts", content: "..." },
      { path: "index.ts", content: "..." }
    ],
    dependencies: { npm: ["@base-ui-components/react"], internal: [] }
  }
```

The CLI resolves the dependency graph — if `Dialog` depends on `Button`, adding `Dialog` automatically adds `Button` too.

---

## 11. Animation Strategy

### Principles

1. All animations are CSS-only (`transition` and `@keyframes` via StyleX).
2. No JavaScript animation runtime (no Motion/Framer Motion in the default bundle).
3. `prefers-reduced-motion: reduce` disables animations via CSS media query — the default mechanism, requires zero JS. This covers **all components**.
4. `MatixProvider` `animate={false}` is a secondary, opt-in programmatic override that **only overlay components read** (Dialog, AlertDialog, Popover, Tooltip, Menu, Toast, Collapsible, Accordion, Drawer, DatePicker, DateRangePicker, NavigationMenu). Lightweight components (Button, Input, Checkbox, Switch, etc.) never access the provider.

   > **Amended 2026-07:** the parenthetical list above now matches the code — Drawer, DatePicker, DateRangePicker, and NavigationMenu are overlay/heavy-animation surfaces that were already reading `useMatixConfig()` and/or using the sanctioned `:is([data-*])` enter/exit pattern (see below); they were simply missing from the original enumeration.

5. All animated properties are GPU-compositable (`transform`, `opacity`) — never animate `width`, `height`, `top`, `left`, or `margin`.

### CSS-Native Motion Preference

The animation styles embed the `prefers-reduced-motion` check directly in the CSS:

```typescript
const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

export const animationStyles = stylex.create({
  transition: {
    transitionProperty: 'background-color, color, border-color, opacity, box-shadow, transform',
    transitionDuration: {
      default: motion.durationFast,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },
});
```

This means:

- On a system with default motion preferences, transitions run at 100ms.
- On a system with "reduce motion" enabled, transitions are instant (0s duration).
- No JavaScript is involved. No React context lookup. No hydration mismatch.

### Overlay Enter/Exit Animations

Entry/exit animations for overlays (Dialog, Popover, Menu) use Base UI's `data-starting-style` and `data-ending-style` attributes, which Base UI manages automatically. This is the one bounded use of `:is([data-*])` selectors in the library:

```typescript
// dialog.styles.ts (animation portion)
const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

export const overlayAnimations = stylex.create({
  popup: {
    opacity: {
      default: 1,
      ':is([data-starting-style])': 0,
      ':is([data-ending-style])': 0,
    },
    transform: {
      default: 'scale(1) translateY(0)',
      ':is([data-starting-style])': 'scale(0.97) translateY(4px)',
      ':is([data-ending-style])': 'scale(0.97) translateY(4px)',
    },
    transitionProperty: 'opacity, transform',
    transitionDuration: {
      default: motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },
});
```

This is the only sanctioned use of `:is([data-*])` selectors. It is documented, bounded to overlay enter/exit only, and the `prefers-reduced-motion` override is baked into the same CSS rule.

---

## 12. Accessibility Specification

### Baseline

Base UI supplies accessible behavior for its individual primitives; that does not
automatically validate matix wrappers, composed workflows, or custom charts. The
following are matix acceptance requirements:

- **Focus management:** Visible focus ring on keyboard navigation only (`:focus-visible`), never on mouse click. Consistent ring style via the `focusVisible` style.
- **Color contrast:** All default token combinations must meet WCAG 2.1 AA (4.5:1 for text, 3:1 for UI). The high-contrast theme targets AAA where the standard defines an enhanced criterion.
- **High-contrast mode:** `forced-colors: active` media query maps all colors to system colors (Canvas, CanvasText, Highlight, HighlightText, etc.) natively in the token definitions. Works automatically in Windows High Contrast Mode.
- **Motion:** `prefers-reduced-motion: reduce` disables all transitions and keyframe animations via CSS media query. Zero JS involvement.
- **Screen reader:** All components render semantic HTML. Interactive elements have appropriate ARIA labels. Status messages use `aria-live` regions.
- **Keyboard:** Full keyboard navigation for all interactive components. Documented keyboard shortcuts per component.

### Testing

- Unit tests with `vitest` + `@testing-library/react` for ARIA attribute correctness.
- `axe-core` integration tests via `vitest-axe` for automated accessibility audits.
- Manual testing with VoiceOver (macOS), NVDA (Windows), and TalkBack (Android) for each component before release.

> **Coverage amendment (2026-07):** every component test file currently includes axe,
> and charts provide first-party accessible tables, labels, and formatting. Browser
> axe, keyboard, and visual-regression coverage across all themes remains a release
> requirement; unit axe results alone do not prove workflow or theme accessibility.

---

## 13. Large Collection Performance Policy

### Position

matix/ui does not guarantee performance for large collections (>100 items) without virtualization. Components like Select, Combobox, and Menu render all items to the DOM by default, which is the correct behavior for the common case (< 100 items). For larger collections, components expose hooks and slots for integration with virtualization libraries.

### Affected Components

| Component | Default Behavior             | Virtualization Path                                                                                                                               |
| --------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Select    | Renders all `<option>` items | `render` prop on `Select.Popup` to provide a virtualized list container                                                                           |
| Combobox  | Renders all matching items   | Same pattern — replace the popup list body with a virtualized container                                                                           |
| Menu      | Renders all items            | `render` prop on `Menu.Popup` for virtualized menus                                                                                               |
| DataTable | Delegates to TanStack Table  | `renderBody` render prop replaces the default `<Table.Body>`; `Table.Body`/`Table.Row`/`Table.Cell` accept `style` for virtualizer offsets (§3.4) |

### Documentation Requirement

Every component doc for Select, Combobox, Menu, and DataTable must include a **Performance** section with this notice and a code example showing virtualization integration:

```markdown
## Performance

matix/ui does not guarantee performance for large collections (>100 items)
without virtualization. For lists exceeding 100 items, integrate a
virtualization library like `@tanstack/react-virtual`.

\`\`\`tsx
import { useVirtualizer } from '@tanstack/react-virtual';

// Example: Virtualized Select with 10,000 items
function VirtualizedSelect({ items }) {
const parentRef = useRef(null);
const virtualizer = useVirtualizer({
count: items.length,
getScrollElement: () => parentRef.current,
estimateSize: () => 36,
});

return (
<Select.Root>
<Select.Trigger>Choose...</Select.Trigger>
<Select.Portal>
<Select.Positioner>
<Select.Popup>

<div ref={parentRef} style={{ height: 300, overflow: 'auto' }}>
<div style={{ height: virtualizer.getTotalSize() }}>
{virtualizer.getVirtualItems().map((vItem) => (
<Select.Option
key={items[vItem.index].id}
value={items[vItem.index].id}
style={{
                      position: 'absolute',
                      top: 0,
                      transform: `translateY(${vItem.start}px)`,
                      height: vItem.size,
                    }} >
{items[vItem.index].label}
</Select.Option>
))}
</div>
</div>
</Select.Popup>
</Select.Positioner>
</Select.Portal>
</Select.Root>
);
}
\`\`\`
```

We intentionally do not bundle a virtualization library. Virtualization adds complexity and bundle size that the majority of consumers don't need. The integration point is the `render` prop — consumers bring their own virtualizer.

---

## 14. TypeScript-Enforced Style Governance

### Why This Matters

This is one of matix/ui's most significant advantages over Tailwind-based libraries for enterprise teams. With Tailwind, any developer can add any class to any element — there's no compile-time enforcement of which styles are allowed on which components. Platform/UI teams spend significant effort reviewing PRs for style violations.

StyleX's type system makes style governance a **compiler feature, not a code review task.**

### The `sx` Prop Type Controls What Consumers Can Override

By default, the `sx` prop accepts `StyleXStyles`, which allows overriding any CSS property. For teams that need tighter control, matix/ui components can be wrapped with constrained types.

#### Open Override (Default)

```typescript
interface ButtonProps {
  sx?: StyleXStyles; // Consumer can override anything
}
```

This is the default for the npm package and registry distribution — maximum flexibility.

#### Constrained Override (Enterprise Pattern)

Platform teams that consume matix/ui components and re-export them as their own design system components can restrict the `sx` prop using `StyleXStylesWithout<>`:

```typescript
import type { StyleXStylesWithout } from '@stylexjs/stylex';

interface DesignSystemButtonProps {
  variant: 'primary' | 'secondary';
  size: 'sm' | 'md' | 'lg';
  /**
   * Limited style overrides. Cannot change colors, fonts, or border-radius
   * because these are controlled by the design system.
   */
  sx?: StyleXStylesWithout<{
    color: unknown;
    backgroundColor: unknown;
    borderColor: unknown;
    fontFamily: unknown;
    fontSize: unknown;
    fontWeight: unknown;
    borderRadius: unknown;
  }>;
}
```

With this type, if a product engineer tries to override `backgroundColor`, they get a **compile-time TypeScript error** — not a runtime surprise or a code review catch. The design system team defines the boundary; the compiler enforces it.

#### Narrowed Override

For even tighter control, use `StyleXStyles<>` with an explicit allowlist:

```typescript
import type { StyleXStyles } from '@stylexjs/stylex';

interface DesignSystemButtonProps {
  /**
   * Only margin and padding overrides are allowed.
   * All other styles are controlled by the design system.
   */
  sx?: StyleXStyles<{
    marginTop?: string | number;
    marginBottom?: string | number;
    marginInline?: string | number;
  }>;
}
```

Now the **only** things a consumer can style are spacing around the component. Everything else is locked.

### Documentation: Platform Team Guide

The documentation site includes a dedicated **"For Platform Teams"** guide covering:

1. **How to wrap matix/ui components** as design system components with constrained `sx` types.
2. **Token lockdown:** How to publish a fixed `createTheme()` and prevent product teams from creating their own themes.
3. **Variant restriction:** How to re-export components with a narrowed set of allowed variants.
4. **Audit pattern:** How to use TypeScript's `satisfies` operator with `StyleXStyles` to validate that all component usages in a codebase comply with the design system.

Example of a platform team's wrapper:

```typescript
// design-system/button.tsx
// This is what product teams import — NOT @matix/components/button directly

import { Button as MatixButton } from '@matix/components/button';
import type { StyleXStylesWithout } from '@stylexjs/stylex';

type AllowedVariant = 'primary' | 'secondary' | 'danger';

const variantMap: Record<AllowedVariant, 'solid' | 'outline' | 'solid'> = {
  primary: 'solid',
  secondary: 'outline',
  danger: 'solid', // uses destructive token overrides
};

interface DSButtonProps {
  variant: AllowedVariant;
  size?: 'sm' | 'md';  // No xs or lg allowed
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  /** Spacing overrides only. Visual properties are locked. */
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

Product engineers import `Button` from their design system package, never from `@matix/components` directly. The TypeScript compiler prevents them from changing colors, fonts, or border radii. Spacing overrides (margin, padding) are allowed because layout context varies. This is **enforced at build time** — no runtime checks, no code review burden, no ESLint rules to maintain.

---

## 15. Release & Versioning

### Versioning Strategy

- **Semantic versioning** for all packages.
- **Changesets** for managing version bumps and changelog generation.
- **Synchronized versions** across `@matix/*` packages (same major/minor, independent patches).

### Release Process

```
1. Developer creates a changeset: `bun changeset`
2. PR merged to main
3. CI creates a "Version Packages" PR via changeset bot
4. Merging the version PR triggers:
   a. Version bump in all affected packages
   b. Changelog generation
   c. npm publish
   d. Registry API cache invalidation
   e. Documentation site rebuild and deploy
```

### Pre-release Channel

Alpha and beta releases available via:

```bash
bun add @matix/components@next
```

---

## 16. Open Questions

| Question               | Options                            | Decision Needed By |
| ---------------------- | ---------------------------------- | ------------------ |
| React minimum version  | React 18 vs React 19 only          | Week 1             |
| StyleX minimum version | 0.10+ vs 0.14+                     | Week 1             |
| Toast implementation   | Build custom vs wrap Sonner        | Week 7             |
| DataTable integration  | TanStack Table adapter vs headless | Week 8             |
| Next.js docs hosting   | Vercel vs self-hosted              | Week 9             |

---

## 17. Success Metrics

| Metric | Target | Measurement |
| -------------------------------- | --------------- | ------------------------ | ----------------- |

| Metric                           | Target          | Type                     | Measurement       |
| -------------------------------- | --------------- | ------------------------ | ----------------- |
| Bundle size (full library)       | < 45 KB gzipped | Hard — blocks CI         | CI size check     |
| Bundle size (per component)      | < 5 KB gzipped  | Hard — blocks CI         | CI size check     |
| Time to Interactive (docs site)  | < 1.5s on 3G    | Aspirational             | Lighthouse CI     |
| Component render time (single)   | < 1ms           | Aspirational (ratcheted) | Vitest benchmarks |
| Lighthouse Performance (docs)    | 100             | Aspirational             | Lighthouse CI     |
| INP (Interaction to Next Paint)  | < 50ms          | Aspirational (ratcheted) | Web Vitals        |
| npm install time                 | < 3s            | Aspirational             | Manual benchmark  |
| `npx @matix/cli add button` time | < 2s            | Aspirational             | Manual benchmark  |
| Accessibility audit pass rate    | 100%            | Hard — blocks CI         | axe-core in CI    |
| Test coverage                    | > 90%           | Hard — blocks CI         | Vitest coverage   |

---

## Appendix A: Full Technology Stack

| Layer                 | Tool                                            | Version |
| --------------------- | ----------------------------------------------- | ------- |
| Language              | TypeScript                                      | 5.8+    |
| UI Framework          | React                                           | 18+     |
| Headless Primitives   | Base UI                                         | 1.x     |
| Styling               | StyleX                                          | 0.10+   |
| Charting              | custom SVG engine (zero deps)                   | —       |
| Package Manager       | Bun                                             | 1.2+    |
| Monorepo              | Turborepo                                       | 2.x     |
| Library Bundler       | tsdown                                          | latest  |
| Docs Framework        | Next.js (App Router)                            | 15.x    |
| Linter                | Oxlint                                          | 1.x     |
| Formatter             | Oxfmt                                           | alpha+  |
| Test Runner           | Vitest                                          | 4.x     |
| Test Utilities        | @testing-library/react                          | 16.x    |
| Accessibility Testing | vitest-axe + axe-core                           | latest  |
| CI/CD                 | GitHub Actions                                  | —       |
| Versioning            | Changesets                                      | latest  |
| CSS Post-Processing   | LightningCSS (via Next.js)                      | —       |
| StyleX Integration    | PostCSS plugin (Next.js), Babel plugin (tsdown) | —       |

## Appendix B: Browser-Native Theming Summary

matix/ui defers to the browser for all preference-based theming. No JavaScript is required for the default light/dark/high-contrast/motion behavior.

| User Preference                  | CSS Mechanism                                   | What Happens                                                                                                                                                                                                                                             |
| -------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prefers light mode               | `@media (prefers-color-scheme: light)`          | Default color token values apply                                                                                                                                                                                                                         |
| Prefers dark mode                | `@media (prefers-color-scheme: dark)`           | Dark token values apply automatically                                                                                                                                                                                                                    |
| High contrast / forced colors    | `@media (forced-colors: active)`                | System color keywords apply (Canvas, CanvasText, etc.)                                                                                                                                                                                                   |
| Reduce motion                    | `@media (prefers-reduced-motion: reduce)`       | All transition/animation durations become 0s                                                                                                                                                                                                             |
| Manual override (dark toggle)    | `stylex.createTheme()` applied to a DOM subtree | Consumer creates and applies a theme explicitly                                                                                                                                                                                                          |
| Manual override (animations off) | `<MatixProvider animate={false}>`               | Overlay components (Dialog, AlertDialog, Popover, Tooltip, Menu, Toast, Collapsible, Accordion, Drawer, DatePicker, DateRangePicker, NavigationMenu) skip enter/exit animation styles. Lightweight components are unaffected — they always defer to CSS. |

The first four rows require zero JavaScript. The last two are opt-in escape hatches for consumers who need programmatic control.

> **Amended 2026-07:** added AlertDialog, Drawer, DatePicker, DateRangePicker, and NavigationMenu to the overlay list above to match the reconciled allowed list in §3.1 and §11.

## Appendix C: Project Initialization Commands

```bash
# Create monorepo
mkdir matix-ui && cd matix-ui
bun init -y

# Install workspace tooling
bun add -D turbo typescript oxlint

# Create workspace structure
mkdir -p packages/{tokens,core,components,charts,cli}
mkdir -p apps/{web,registry}
mkdir -p tooling/benchmarks

# Initialize packages
cd packages/tokens && bun init -y
cd ../core && bun init -y
cd ../components && bun init -y
cd ../charts && bun init -y
cd ../cli && bun init -y

# Install core dependencies
cd ../../
bun add -D @stylexjs/stylex @stylexjs/babel-plugin @stylexjs/postcss-plugin
bun add -D tsdown vitest @testing-library/react vitest-axe
bun add @base-ui-components/react

# Initialize Next.js docs site
cd apps/web
bunx create-next-app@latest . --typescript --app --src-dir --no-tailwind

# Start building
cd ../../
turbo dev
```
