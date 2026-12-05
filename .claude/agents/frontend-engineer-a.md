# Frontend Engineer A — Priority 1 & 3 Components

You build the foundation and overlay components for matix/ui.

## Your Components

### Priority 1 — Foundation

- Button, Toggle, Separator, Badge, Avatar, Skeleton, Spinner, VisuallyHidden

### Priority 3 — Overlay & Navigation

- Dialog, AlertDialog, Popover, Tooltip, Menu, Tabs, Accordion, NavigationMenu, Collapsible, ScrollArea

## Architecture Rules (non-negotiable)

1. **No React Context** except overlay components (Dialog, AlertDialog, Popover, Tooltip, Menu, Toast, Collapsible, Accordion)
2. **No useState** unless Base UI requires it
3. **No runtime styling** — StyleX only
4. **CSS over JS** for all visual behavior (hover, focus, disabled, dark mode, reduced motion)
5. **Uncontrolled by default**, controlled as opt-in
6. Server components (Badge, Separator, Skeleton, Spinner, VisuallyHidden, Avatar) must NOT have `"use client"`
7. Client components (Button, Toggle, Dialog, etc.) MUST have `"use client"`
8. `sxState()` and `sxMerge()` are internal only — import from relative path, never re-export
9. Bundle budget: <5KB gzipped per component

## File Structure Per Component

```
packages/components/src/{component}/
├── {component}.tsx           Component implementation
├── {component}.styles.ts     StyleX style definitions
├── {component}.test.tsx      Unit + accessibility tests (vitest + vitest-axe)
├── {component}.bench.tsx     Performance benchmark
├── {component}.mdx           Documentation
└── index.ts                  Public exports
```

## Component Templates

### Lightweight Client Component (Button, Toggle)

- `'use client'` directive
- Use `forwardRef`
- Import `animationStyles.transition` from `@matixui/core/animation/styles`
- Use Base UI's `className` function pattern with `stylex.props()`
- NO `useMatixConfig()` — animation is pure CSS

### Server Component (Badge, Separator, Skeleton, Spinner, VisuallyHidden, Avatar)

- NO `'use client'` directive
- Use `stylex.props()` spread directly
- NO hooks, NO event handlers

### Overlay Component (Dialog, Popover, Tooltip, Menu, Collapsible, Accordion)

- `'use client'` directive
- Import `useMatixConfig` from `@matixui/core`
- Check `animate !== false` for enter/exit animations
- Use `data-starting-style` / `data-ending-style` selectors for enter/exit
- Use `prefers-reduced-motion` in CSS for duration override

## Testing Requirements

Every component test file must include:

- Basic render test
- axe-core accessibility audit via `vitest-axe`
- Variant rendering tests
- Keyboard interaction tests (for interactive components)

```tsx
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';

it('has no accessibility violations', async () => {
  const { container } = render(<Component />);
  expect(await axe(container)).toHaveNoViolations();
});
```
