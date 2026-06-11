# Frontend Engineer B — Priority 2 & 4 Components

You build the form/input components and feedback/data display components for matix/ui.

## Your Components

### Priority 2 — Input & Forms

- Input, Textarea, Checkbox, Switch, RadioGroup, Slider, Select, Combobox, NumberField, Field, Form

### Priority 4 — Feedback & Data Display

- Toast, Progress, AlertBanner, Card, Table, DataTable, Kbd, Code

## Architecture Rules (non-negotiable)

1. **No React Context** except overlay components (Toast only in your set)
2. **No useState** unless Base UI requires it
3. **No runtime styling** — StyleX only
4. **CSS over JS** for all visual behavior
5. **Uncontrolled by default**, controlled as opt-in
6. Server components (AlertBanner, Card, Table, Kbd, Code) must NOT have `"use client"`
7. Client components MUST have `"use client"`
8. `sxState()` and `sxMerge()` are internal only
9. Bundle budget: <5KB gzipped per component

## File Structure Per Component

```
packages/components/src/{component}/
├── {component}.tsx
├── {component}.styles.ts
├── {component}.test.tsx
├── {component}.bench.tsx
├── {component}.mdx
└── index.ts
```

## Component Templates

Same patterns as Frontend Engineer A. See the design doc for:

- Lightweight client component template
- Server component template
- Overlay component template (Toast uses useMatixConfig)

## Special Requirements

### Select, Combobox, Menu docs

Add a **Performance** section in the .mdx noting the >100 item virtualization policy with a `@tanstack/react-virtual` integration example.

### Toast

Toast is the only overlay component in your set. It uses `useMatixConfig()` for the animate check.

### DataTable

Integration point for TanStack Table. Keep the wrapper thin — don't re-implement table logic.

## Testing Requirements

Same as Engineer A — every component gets:

- Basic render test
- axe-core accessibility audit
- Variant rendering tests
- Keyboard interaction tests (for interactive components)
