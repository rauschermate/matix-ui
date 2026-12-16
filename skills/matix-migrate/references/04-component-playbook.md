# Phase 5: the component playbook

One component family at a time, in this order, with the same loop every time.

## Order

1. **Theme and tokens** (Phase 3) — done before any component.
2. **Leaves**: Button, IconButton, Badge, Avatar, Separator, Skeleton, Spinner, Kbd,
   Code, Toggle. High count, low risk, and they prove the theme.
3. **Form controls**: Input, Textarea, NumberField, Checkbox, Switch, RadioGroup, Select,
   Combobox, Slider, then Field and Form around them, then Calendar / DatePicker /
   DateRangePicker.
4. **Overlays, by user flow**: Tooltip, Popover, Menu, Dialog, AlertDialog, Drawer,
   Toast. Move every overlay of one flow together (see `03-coexistence.md` § 4–5).
5. **Navigation**: Tabs, Accordion, Collapsible, Breadcrumb, Pagination,
   NavigationMenu, ScrollArea.
6. **Data display**: Card, AlertBanner, Progress, Table, DataTable.
7. **Charts**: one chart type at a time (`from-other-systems.md` § Charts).
8. **Layout primitives** (Box, Stack, Flex, Grid, Container) and **typography**
   components (Text, Heading). These are the long tail; convert screen by screen.
9. **Global styles** the old system provided (reset, body font, link colors).

Within a family, start with the component that has the most call sites. Use
`inventory.mjs` for the counts.

## The loop

For every component:

1. **Inventory.** `node <skill-dir>/scripts/inventory.mjs --root . --component Button`
   lists the files and the props used across all call sites.
2. **Read the usage patterns.** Grep the call sites. Note every prop, every variant
   value, every child pattern (icons, loading states), every `className` / `sx` /
   `style` override, and every `as` / `component` / `asChild` usage.
3. **Read the target.** The mapping row in `from-<system>.md` and the matix entry in
   `00-matix-api.md`.
4. **Decide the strategy** (below) and write it in `MIGRATION.md`.
5. **Migrate the call sites in scope.** Rewrite imports and props. Translate overrides
   to `sx`. Do not leave dead imports.
6. **Verify.** Typecheck, lint, unit tests. Fix snapshot tests by re-recording only after
   you confirmed the rendered result by eye. Open the screens; check light and dark;
   check keyboard behavior for interactive components.
7. **Commit.** `migrate Button to matix` (short, imperative, one family).
8. **Update progress.** `node <skill-dir>/scripts/inventory.mjs --root . --progress` and
   the component table in `MIGRATION.md`.

## Strategies

| Strategy           | Use when                                                                                           | How                                                                                                                                                                              |
| ------------------ | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Direct replacement | Props map 1:1 or nearly                                                                            | Change the import and the props at each call site                                                                                                                                |
| Adapter            | Many call sites (> 20) use props that do not map 1:1, or the app already wraps the old component   | Write `src/components/ui/<name>.tsx` that maps the old props onto matix; migrate call sites to the adapter; inline the adapter later or keep it as the app's design-system layer |
| Composition        | matix has the parts but not the exact component (toggle group, notification badge, confirm dialog) | Build a small app component from matix parts and tokens; place it in `src/components/ui/`                                                                                        |
| Keep old           | No matix equivalent and no cheap composition (rich text editor, tree view, data grid with editing) | Leave it, isolate it (§ coexistence), log it under "Gaps" with the reason                                                                                                        |

Prefer direct replacement. Adapters are a bridge, not a destination, unless the team
wants a wrapped design system layer (then narrow the types as the "For Platform Teams"
guide describes).

## Prop translation rules

### Variants and colors

- Map by intent, not by name: primary action → `solid`; secondary → `soft` or `outline`
  (pick one per app and stay consistent); tertiary / toolbar → `ghost`; inline text
  action → `link`; danger → `destructive`.
- matix has no per-instance `color` / `colorScheme` prop. A success or warning button is
  a theme decision, not a prop. Where the old code sets one-off colors, use `sx` with
  tokens (`colors.success`), and log it.
- Sizes: `small` → `sm`, `medium`/default → `md`, `large` → `lg`, numeric sizes (Radix
  1–4) → `xs`–`lg`.

### Overrides

- `className` with utilities or a CSS module → a `stylex.create` block in a sibling
  `<file>.styles.ts` (or in the same file), passed as `sx`. Translate every rule; use
  tokens for colors, spacing, radii, type.
- Inline `style={{ }}` with static values → `sx`. Dynamic values (measured widths,
  pointer positions, colors from data) → a StyleX dynamic style: `stylex.create({ w:
  (px: number) => ({ width: px }) })` then `sx={styles.w(width)}`. Every `sx` and
  part `*Sx` prop puts both the class and the inline value on the element. Do not
  pass a dynamic style to the `sx()` helper: it returns the class only.
  `Table.Row`/`Cell`/`Body` also accept `style` for virtualizer output.
- Old `sx` (MUI, Chakra, Theme UI: runtime objects with shorthands and responsive arrays)
  → StyleX objects: `p: 2` → `paddingBlock` and `paddingInline` of `spacing['4']` (MUI)
  or `spacing['2']` (Chakra). Use longhands, because an `sx` `padding` or `margin` loses
  to the matix longhands;
  `bgcolor: 'primary.main'` → `backgroundColor: colors.primary`; `{ xs: 1, md: 2 }` →
  `{ default: spacing['1'], '@media (min-width: 900px)': spacing['2'] }`.
- Pseudo-classes: `{ color: { default: colors.fgBase, ':hover': colors.primary } }`.
  StyleX does not support descendant selectors (`& > span`) or parent-driven child
  styles; restructure so each element styles itself.

### Polymorphism

- `as={Link}`, `component={Link}`, `asChild` + `<Link>`, `href` on a button →
  `<Button render={<Link href="/x" />} nativeButton={false}>`. For sub-parts that are
  triggers: `<Dialog.Trigger render={<Button variant="outline" />}>`.

### Events and state

- `onChange(event)` on selects, radios, sliders, switches → `onValueChange(value)` /
  `onCheckedChange(checked, event)`. Native `Input` and `Textarea` keep `onChange(event)`.
- `open` / `isOpen` / `visible` / `show` → `open`; `onClose` / `onHide` /
  `onOpenChange` → `onOpenChange(open)`; call the old `onClose` when `open === false`.
- `defaultOpen`, `defaultValue`, `defaultChecked` keep their names.
- Index-based APIs (Chakra tabs, Bootstrap `eventKey`) → matix `Tabs` string values;
  string-keyed accordions (shadcn, Mantine, Radix) → matix `Accordion` **string `value` arrays** (give each `Accordion.Item` a `value`).
- Loading states (`loading`, `isLoading`) → `disabled` plus a `<Spinner size="sm" />`
  child before the label.

### Icons and slots

- `startIcon` / `leftIcon` / `leftSection` / `startContent` → the icon as the first
  child with `size="1em"`; `endIcon` etc. → the last child.
- Icon-only buttons → `IconButton` with `aria-label`.
- Input adornments (`InputAdornment`, `InputLeftElement`, `addonBefore`, `startContent`,
  `TextField.Slot`) → `prefix` / `suffix`.
- Labels, helper text, and errors that lived on the input (`label`, `helperText`,
  `description`, `errorMessage`, `FormLabel`, `FormErrorMessage`) → `Field` around the
  control with `label`, `description`, `error`, `required`.

### Layout and typography

No matix layout or text components. Convert to semantic HTML plus StyleX:

```ts
// src/components/layout.styles.ts
import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { colors } from '@matixui/tokens/colors.stylex';

export const layout = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', gap: spacing['4'] },
  row: { display: 'flex', alignItems: 'center', gap: spacing['2'] },
  grid2: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: spacing['4'] },
  container: { maxWidth: '1200px', marginInline: 'auto', paddingInline: spacing['6'] },
});

export const text = stylex.create({
  h1: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.tight,
    margin: 0,
  },
  h2: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.tight,
    margin: 0,
  },
  body: { fontSize: fontSize.base, lineHeight: lineHeight.normal, color: colors.fgBase, margin: 0 },
  muted: { fontSize: fontSize.sm, color: colors.fgMuted },
});
```

```tsx
<section {...stylex.props(layout.stack)}>
  <h2 {...stylex.props(text.h2)}>Billing</h2>
  <p {...stylex.props(text.muted)}>Manage invoices.</p>
</section>
```

`<Stack spacing={2}>` → `layout.stack` with the mapped gap; `<Grid container
spacing={2}><Grid item xs={12} md={6}>` → CSS grid with a media query; `<Box p={2}>` → a
`div` with `padding`. Convert one screen at a time; do not build a generic Box.

## Tests

- Queries by role, label, and text keep working. Base UI renders correct roles.
- Class-name assertions (`.MuiButton-root`, `.chakra-button`, `[data-slot=...]`) must
  become role/text queries.
- Snapshot tests change. Re-record after a visual check, one component at a time.
- Overlay tests: matix portals into `document.body`; use `screen` queries, and `await
  findByRole('dialog')` for enter animations. `MatixProvider animate={false}` in test
  setup removes animation timing from tests.

## Storybook

Stories keep working once the builder compiles StyleX (`01-setup-stylex.md`). Migrate
each story with its component so the visual review has a place to happen.

## Codemods

- Rewrite imports mechanically (ripgrep + sed, or a small jscodeshift / ts-morph
  script) when a family has more than ~30 call sites with identical shape.
- Never rewrite props blindly. Variant and event mappings need eyes on each call site.
- After a mechanical pass, run typecheck; the errors are your worklist.

## Done criteria per component

- `inventory.mjs --progress` shows 0 remaining imports of the old component in scope.
- Typecheck, lint, tests, and build pass.
- Every screen that uses it was opened in light and dark.
- Interactive components: focus ring visible on keyboard focus, Escape closes overlays,
  arrow keys work in menus, tabs, radio groups, sliders.
- `MIGRATION.md` row is filled: old → new, strategy, gaps.
