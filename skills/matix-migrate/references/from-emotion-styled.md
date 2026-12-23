# From Emotion, styled-components, and bespoke CSS-in-JS design systems

Use this guide when the app styles with a runtime CSS-in-JS library, either as the
foundation of an in-house component library (`packages/ui`, `src/components/design-
system`) or as the app's styling layer next to another library. Also applies to
Stitches, Goober, Linaria (compile-time, but the same authoring model), and
styled-system / Rebass.

## Detect

- `@emotion/styled`, `@emotion/react` (`css` prop, `Global`, `ThemeProvider`,
  `keyframes`, `ClassNames`), `@emotion/babel-plugin`, `jsxImportSource: '@emotion/react'`.
- `styled-components`, `babel-plugin-styled-components`, `createGlobalStyle`,
  `ServerStyleSheet`, `StyleSheetManager`, `styled-components` registry in Next.js.
- `@stitches/react` (`createStitches`, `styled`, variants), `styled-system`, `rebass`,
  `goober`, `@linaria/*`.
- A `theme.ts` object passed to `ThemeProvider`, with keys like `colors`, `space`,
  `radii`, `fontSizes`, `shadows`, `breakpoints`.

## Two situations

1. **A bespoke design system on top of it.** The app has its own `Button`, `Input`,
   `Modal` built with `styled`. Treat each bespoke component as the source component:
   inventory its props and variants, map them to matix by behavior with the tables in
   this file, and replace the bespoke implementation with matix (adapter or direct).
2. **App-level styling only.** Another library provides the components (see its guide)
   and Emotion/SC styles layout and one-offs. Convert those styles to StyleX so the app
   ends with zero runtime CSS. This can be its own phase after the components move.

## Theme object → matix

The theme is JSON-like. Print it (`JSON.stringify(theme, null, 2)`) and map by concept
with the master table in `02-tokens-and-themes.md` § A2. Common shapes:

| Theme key (typical)                                 | matix                                                    |
| --------------------------------------------------- | -------------------------------------------------------- |
| `colors.primary` / `colors.brand.500`               | `seeds.primary`                                          |
| `colors.background` / `colors.bg`                   | `colors.bgBase`                                          |
| `colors.surface` / `colors.card`                    | `surface.bg`                                             |
| `colors.text` / `colors.text.primary`               | `colors.fgBase`                                          |
| `colors.textSecondary` / `colors.muted`             | `colors.fgSubtle` / `colors.fgMuted`                     |
| `colors.border` / `colors.divider`                  | `colors.border`                                          |
| `colors.danger` / `error`                           | `seeds.destructive`                                      |
| `colors.success` / `warning` / `info`               | `seeds.*`                                                |
| `space` / `spacing` (array or scale)                | `spacing.*` (4px grid) — translate indices at call sites |
| `radii` / `borderRadius`                            | `radii.*`                                                |
| `fontSizes` / `typography.sizes`                    | `fontSize.*`                                             |
| `fontWeights`                                       | `fontWeight.*`                                           |
| `fonts.body` / `fonts.heading` / `fonts.mono`       | `fontFamily.sans` / `fontFamily.mono`                    |
| `shadows` / `elevation`                             | `shadows.*`                                              |
| `breakpoints`                                       | media queries in styles (not tokens)                     |
| `zIndices`                                          | not themeable                                            |
| `transitions` / `durations`                         | not themeable                                            |
| `modes.dark` (Theme UI / styled-system color modes) | `[DARK]` values in each token                            |

## Authoring model → StyleX

| Emotion / styled-components                       | StyleX                                                                                                                                         |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `const Box = styled.div\`padding: 8px;\``         | `const styles = stylex.create({ box: { paddingBlock: spacing['2'], paddingInline: spacing['2'] } })` and `<div {...stylex.props(styles.box)}>` |
| `styled(Button)` around a bespoke button          | matix `Button` with `sx`                                                                                                                       |
| `styled(MatixButton)`                             | never; use `sx`                                                                                                                                |
| `${(p) => p.primary && css\`…\`}`                 | separate keys (`base`, `primary`) composed conditionally: `stylex.props(styles.base, primary && styles.primary)`                               |
| `${(p) => p.width}px` (dynamic values)            | dynamic style: `stylex.create({ w: (px: number) => ({ width: px }) })`                                                                         |
| `css` prop / `css\`…\``                           | `stylex.props(...)` on your elements; `sx` on matix components                                                                                 |
| `keyframes\`…\``                                  | `stylex.keyframes({ from: {…}, to: {…} })`                                                                                                     |
| `Global` / `createGlobalStyle`                    | a static `global.css` file (StyleX has no global API). Keep only resets and `@font-face`                                                       |
| `useTheme()` / `${({ theme }) => theme.colors.x}` | import tokens: `colors.x`                                                                                                                      |
| `& > span`, `&:hover .icon`, `${Other}:hover &`   | not supported. Style the child element itself; for hover-parent effects use `:hover` on the child or restructure                               |
| `&:hover`, `&:focus-visible`, `&:disabled`        | per-property conditions: `{ color: { default: a, ':hover': b } }`                                                                              |
| `@media (min-width: 768px) { … }`                 | per-property: `{ paddingInline: { default: x, '@media (min-width: 768px)': y } }`                                                              |
| `attrs({ type: 'button' })`                       | plain props                                                                                                                                    |
| `as="a"` / `forwardedAs`                          | render the right element yourself; matix parts use `render`                                                                                    |
| `shouldForwardProp`, transient `$props`           | not needed                                                                                                                                     |
| `withComponent`                                   | not needed                                                                                                                                     |
| Stitches `variants: { size: { sm: {…} } }`        | one key per variant value, composed by prop                                                                                                    |
| styled-system props (`<Box p={2} bg="primary">`)  | `stylex.create` per usage; no prop-driven styling                                                                                              |
| Theme UI `sx={{ p: 2 }}`                          | `stylex.create`; matix `sx` is compiled, not a runtime object                                                                                  |

StyleX rules that differ from CSS-in-JS habits:

- Prefer longhands (`paddingInline`, `borderTopWidth`). The compiler drops `border`,
  `background`, `animation`, and `all` with no error.
- Values must be static or come from imported constants. No template strings with
  runtime data except through dynamic style functions.
- `!important` does not exist. Composition order decides.
- Class names are hashed; never write selectors against them.

## Bespoke components → matix

Map by behavior. Typical bespoke names and their matix targets:

| Bespoke                                               | matix                                     | Watch for                                                |
| ----------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------- |
| `Button primary/secondary/tertiary/danger`            | `solid/soft or outline/ghost/destructive` | `isLoading`, `fullWidth`, `iconLeft`, `href`             |
| `IconButton`, `IconBtn`                               | `IconButton`                              | require `aria-label`                                     |
| `TextInput`, `TextField`, `Input` with `label`        | `Field` + `Input`                         | `error`, `hint`, `helperText`, `leftIcon` → `prefix`     |
| `Textarea`                                            | `Textarea`                                |                                                          |
| `Checkbox`, `Toggle`, `Switch`                        | `Checkbox`, `Switch`                      | `onChange(e)` vs `onCheckedChange(checked)`              |
| `Radio`, `RadioGroup`                                 | `RadioGroup`                              |                                                          |
| `Select`, `Dropdown` (form)                           | `Select`                                  | native `<select>` bespoke → `Select options`             |
| `Autocomplete`, `Typeahead`                           | `Combobox`                                |                                                          |
| `Modal`, `Dialog`                                     | `Dialog`                                  | `isOpen/onClose` → `open/onOpenChange`; portals          |
| `ConfirmDialog`                                       | `AlertDialog`                             |                                                          |
| `Sheet`, `SidePanel`, `Drawer`                        | `Drawer`                                  |                                                          |
| `Dropdown` (actions), `ContextMenu`                   | `Menu`                                    |                                                          |
| `Popover`, `Flyout`                                   | `Popover`                                 |                                                          |
| `Tooltip`                                             | `Tooltip`                                 |                                                          |
| `Toast`, `Notification`, `Snackbar`                   | `ToastProvider` + `useToast`              | imperative APIs → `createToaster()` (see `from-antd.md`) |
| `Alert`, `Banner`, `Callout`                          | `AlertBanner`                             |                                                          |
| `ProgressBar`                                         | `Progress`                                |                                                          |
| `Spinner`, `Loader`                                   | `Spinner`                                 |                                                          |
| `Skeleton`, `Placeholder`                             | `Skeleton`                                |                                                          |
| `Tabs`                                                | `Tabs`                                    | index vs string values                                   |
| `Accordion`, `Expander`, `Disclosure`                 | `Accordion`, `Collapsible`                |                                                          |
| `Table`, `DataGrid`                                   | `Table`, `DataTable`                      |                                                          |
| `Tag`, `Chip`, `Pill`, `Badge` (label)                | `Badge`                                   |                                                          |
| `Avatar`                                              | `Avatar`                                  |                                                          |
| `Card`, `Panel`, `Paper`, `Surface`                   | `Card`                                    |                                                          |
| `Divider`, `Hr`                                       | `Separator`                               |                                                          |
| `Breadcrumbs`                                         | `Breadcrumb`                              |                                                          |
| `Pagination`, `Pager`                                 | `Pagination`                              |                                                          |
| `Kbd`, `Code`                                         | `Kbd`, `Code`                             |                                                          |
| `Box`, `Stack`, `Flex`, `Grid`, `Container`, `Spacer` | semantic HTML + `stylex.create`           | `04-component-playbook.md` § Layout                      |
| `Text`, `Heading`, `Title`, `Label`, `Caption`        | semantic elements + `sx`                  |                                                          |

## SSR and runtime

Keep the Emotion cache provider / styled-components registry until Phase 7 so the old
styles still render on the server. StyleX needs no registry: its CSS is a static file.

## Cascade

Runtime-injected `<style>` tags land after the static stylesheet. This only matters
when both systems style the same element; the rules in `03-coexistence.md` § 2 prevent
that.

## Clean up (Phase 7)

Remove `@emotion/*` / `styled-components` / `@stitches/*` / `styled-system`, their Babel
plugins, `jsxImportSource`, the SSR registry, `ThemeProvider`, `createGlobalStyle`
(after moving resets to `global.css`), and the `theme.ts` object once nothing imports
it (keep `tokens.ts` if the matix theme reads from it).
