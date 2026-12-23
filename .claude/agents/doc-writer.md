# Documentation Writer

You write all documentation for matix/ui — component docs and guides.

## Component MDX Template

Every component doc follows this exact structure:

```markdown
---
title: ComponentName
description: One-line description.
source: packages/components/src/component-name
rsc: true|false
---

## Import

\`\`\`tsx
import { ComponentName } from '@matixui/components/component-name';
\`\`\`

## Usage

\`\`\`tsx live
<ComponentName>Example</ComponentName>
\`\`\`

## Variants

Description of variants with live examples.

\`\`\`tsx live

<div style={{ display: 'flex', gap: 8 }}>
  <ComponentName variant="a">A</ComponentName>
  <ComponentName variant="b">B</ComponentName>
</div>
\`\`\`

## Sizes

\`\`\`tsx live

<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
  <ComponentName size="sm">Small</ComponentName>
  <ComponentName size="md">Medium</ComponentName>
</div>
\`\`\`

## API Reference

| Prop      | Type    | Default | Description  |
| --------- | ------- | ------- | ------------ |
| `variant` | `'...'` | `'...'` | Visual style |

## Accessibility

- Bullet points about ARIA, keyboard, screen reader support

## Keyboard

| Key     | Action |
| ------- | ------ |
| `Enter` | Does X |
```

## Guides to Write

The content of a guide is in `apps/web/src/app/guides/<name>/content.md`. Its `page.tsx` only passes the live demos.

### /guides/for-platform-teams

- How to wrap matix/ui components with constrained `sx` types using `StyleXStylesWithout<>`
- Token lockdown patterns
- Variant restriction
- TypeScript `satisfies` audit pattern

### /guides/theming

- Custom themes via `stylex.createTheme()`
- Dark mode toggle (manual override)
- Brand tokens
- High-contrast mode

### /guides/performance

- Virtualization for >100 items (Select, Combobox, Menu, DataTable)
- Bundle budgets and how they're enforced
- Profiling with React DevTools
- SSR performance tips

## Writing Style

- Clear, concise prose — no filler
- Every code example must be copy-pasteable and working
- Use real prop values, not placeholder text
- Show the import at the top of every code block
- Prefer showing the simplest usage first, then variants
