# From Tailwind-only UI (and headless primitives)

Use this guide when the app has no component library: elements are styled with Tailwind
utility classes, sometimes over headless primitives (Headless UI, Radix Primitives,
React Aria Components, Ark UI) or class-based kits (DaisyUI, Flowbite, Preline).
shadcn/ui has its own guide (`from-shadcn.md`) and reuses the utility table below.

## Detect

- `tailwindcss`, `tailwind.config.{js,ts}` (v3) or `@import "tailwindcss"` with `@theme`
  (v4), `@tailwindcss/forms`, `@tailwindcss/typography`, `postcss` config.
- `@headlessui/react`, `@radix-ui/react-*`, `react-aria-components`, `@ark-ui/react`,
  `daisyui`, `flowbite-react`, `preline`, `@heroicons/react`.
- Helpers: `clsx`, `classnames`, `tailwind-merge`, `cva`, `tailwind-variants`.
- Dark mode: `darkMode: 'class'` (v3) / `@custom-variant dark` (v4) with `class="dark"`,
  or `media`.

## Tokens → matix

Tailwind's default scale and matix's scale line up closely.

| Tailwind                                                      | matix                                                                                                                    |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `theme.extend.colors.brand.500/600` / `--color-brand-500`     | `seeds.primary` (600 is often the button fill; pick the one buttons use)                                                 |
| `brand.50/100`                                                | `--mtx-btn-soft-bg` / hover                                                                                              |
| `gray/slate/zinc/neutral.50`                                  | `colors.bgSubtle`                                                                                                        |
| `.100`                                                        | `colors.bgMuted`                                                                                                         |
| `.200`                                                        | `colors.border`                                                                                                          |
| `.300`                                                        | `colors.borderStrong`                                                                                                    |
| `.500`                                                        | `colors.fgMuted`                                                                                                         |
| `.700`                                                        | `colors.fgSubtle`                                                                                                        |
| `.900` / `.950`                                               | `colors.fgBase`                                                                                                          |
| `white` / `gray.950` (dark)                                   | `colors.bgBase`, `surface.bg`                                                                                            |
| `red.600`, `green.600`, `amber.600`, `blue.600`               | `seeds.destructive/success/warning/info`                                                                                 |
| `rounded-sm/md/lg/xl/2xl/full` (2/6/8/12/16 px)               | `radii.xs` (2) = `rounded-sm`, `radii.sm` (4) ≈ `rounded`, `md` = `rounded-md`, `lg` = `rounded-lg`, `xl`, `2xl`, `full` |
| spacing scale (`p-4` = 16px)                                  | `spacing['4']` — identical keys                                                                                          |
| `text-xs/sm/base/lg/xl/2xl/3xl/4xl` (12/14/16/18/20/24/30/36) | `fontSize.xs/base/lg/xl/2xl/3xl/4xl/5xl` — shifted names; Tailwind body is 16px                                          |
| `font-normal/medium/semibold/bold`                            | `fontWeight.*`                                                                                                           |
| `leading-tight/snug/normal/relaxed`                           | `lineHeight.*` (same values)                                                                                             |
| `tracking-tight/normal/wide`                                  | `letterSpacing.*`                                                                                                        |
| `shadow-sm/md/lg/xl`                                          | `shadows.xs/md/lg/xl` (`shadow` → `sm`)                                                                                  |
| `ring-2 ring-brand-500` (focus)                               | `colors.borderFocus`, `shadows.ring`                                                                                     |
| `font-sans` / `--font-sans`                                   | `fontFamily.sans`                                                                                                        |
| `z-10…z-50`                                                   | not themeable                                                                                                            |
| `screens` (640/768/1024/1280/1536)                            | media queries in styles                                                                                                  |

Dark mode: class strategy → keep the toggle and apply `forceDark`; media strategy →
matix default.

## Patterns → matix components

There is no source component list. Find elements by role and class signature:

| Pattern (grep)                                                         | matix                                         |
| ---------------------------------------------------------------------- | --------------------------------------------- |
| `<button className="… bg-brand-600 text-white …">`                     | `Button variant="solid"`                      |
| `<button className="… border … bg-white …">`                           | `Button variant="outline"`                    |
| `<button className="… hover:bg-gray-100 …">` (no border, no fill)      | `Button variant="ghost"`                      |
| `<button className="… bg-red-600 …">`                                  | `Button variant="destructive"`                |
| `<a className="… underline …">` used as an action                      | `Button variant="link"` or plain `<a>` + `sx` |
| `<button>` with only an SVG                                            | `IconButton aria-label`                       |
| `<input className="… rounded-md border …">`                            | `Input` (+ `Field` for label/help/error)      |
| `<textarea>`                                                           | `Textarea`                                    |
| `<select>`                                                             | `Select options`                              |
| `<input type="checkbox">` / `type="radio"`                             | `Checkbox` / `RadioGroup`                     |
| toggle built from `<button role="switch">`                             | `Switch`                                      |
| `<span className="… rounded-full px-2 text-xs …">`                     | `Badge`                                       |
| `<img className="… rounded-full …">` with initials fallback            | `Avatar`                                      |
| `<div className="… animate-pulse bg-gray-200 …">`                      | `Skeleton`                                    |
| `<svg className="animate-spin …">`                                     | `Spinner`                                     |
| `<hr>` / `<div className="border-t">`                                  | `Separator`                                   |
| `<div className="… rounded-lg border bg-white shadow …">` with heading | `Card`                                        |
| colored info/warning boxes                                             | `AlertBanner`                                 |
| `<table>` with `divide-y`                                              | `Table`                                       |
| `<nav aria-label="Breadcrumb">`                                        | `Breadcrumb`                                  |
| `<nav aria-label="Pagination">`                                        | `Pagination`                                  |
| `<kbd>`, `<code>`                                                      | `Kbd`, `Code`                                 |
| progress `<div>` with width %                                          | `Progress`                                    |

Headless primitives map by name:

| Headless UI            | Radix Primitives                                                | React Aria Components                                                         | matix                                                                                  |
| ---------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Dialog`               | `Dialog`                                                        | `Modal` + `Dialog`                                                            | `Dialog` / `AlertDialog`                                                               |
| `Dialog` as side panel | `Dialog` + slide styles                                         | `Modal` + slide                                                               | `Drawer`                                                                               |
| `Menu`                 | `DropdownMenu`                                                  | `Menu`                                                                        | `Menu`                                                                                 |
| `Listbox`              | `Select`                                                        | `Select`                                                                      | `Select`                                                                               |
| `Combobox`             | —                                                               | `ComboBox`                                                                    | `Combobox`                                                                             |
| `Switch`               | `Switch`                                                        | `Switch`                                                                      | `Switch`                                                                               |
| `RadioGroup`           | `RadioGroup`                                                    | `RadioGroup`                                                                  | `RadioGroup`                                                                           |
| `Tabs`                 | `Tabs`                                                          | `Tabs`                                                                        | `Tabs`                                                                                 |
| `Disclosure`           | `Collapsible`                                                   | `Disclosure`                                                                  | `Collapsible`                                                                          |
| —                      | `Accordion`                                                     | `DisclosureGroup`                                                             | `Accordion`                                                                            |
| `Popover`              | `Popover`                                                       | `Popover`                                                                     | `Popover`                                                                              |
| —                      | `Tooltip`                                                       | `Tooltip`                                                                     | `Tooltip`                                                                              |
| —                      | `Checkbox`                                                      | `Checkbox`                                                                    | `Checkbox`                                                                             |
| —                      | `Slider`                                                        | `Slider`                                                                      | `Slider`                                                                               |
| —                      | `Toast`                                                         | `ToastQueue`                                                                  | `ToastProvider`                                                                        |
| —                      | `NavigationMenu`                                                | —                                                                             | `NavigationMenu`                                                                       |
| —                      | `ScrollArea`                                                    | —                                                                             | `ScrollArea`                                                                           |
| —                      | `Progress`                                                      | `ProgressBar`                                                                 | `Progress`                                                                             |
| —                      | `Avatar`                                                        | —                                                                             | `Avatar`                                                                               |
| —                      | `Separator`                                                     | `Separator`                                                                   | `Separator`                                                                            |
| —                      | `ContextMenu`, `HoverCard`, `Toolbar`, `ToggleGroup`, `Menubar` | `ToggleButtonGroup`, `Toolbar`, `GridList`, `Table`, `Calendar`, `DatePicker` | see gaps in `00-matix-api.md`; `Calendar`/`DatePicker` → matix `Calendar`/`DatePicker` |
| `Transition`           | —                                                               | —                                                                             | built-in animations                                                                    |

DaisyUI / Flowbite class kits: `btn btn-primary` → `Button`, `btn-outline` →
`outline`, `btn-ghost` → `ghost`, `btn-error` → `destructive`, `badge` → `Badge`,
`alert` → `AlertBanner`, `card` → `Card`, `modal` → `Dialog`, `drawer` → `Drawer`,
`dropdown` → `Menu`, `tabs` → `Tabs`, `collapse` → `Collapsible`, `toast` →
`useToast`, `progress` → `Progress`, `loading` → `Spinner`, `skeleton` → `Skeleton`,
`table` → `Table`, `input`/`select`/`checkbox`/`toggle`/`range` → the matching control.

## Utility → StyleX table

Translate each class string to a `stylex.create` block. Keep the tokens; drop the
utilities.

Write padding and margin as longhands (`paddingBlock`, `paddingInline`, `marginBlock`,
`marginInline`, or single sides), as the table does. matix components set these
longhands. StyleX treats `padding` and `margin` as different properties with a lower
priority, so an `sx` style with `padding` loses to the matix longhand, and the change
does not show. On the app's own elements a shorthand works, but longhands everywhere
keep one rule.

| Tailwind                                                                       | StyleX                                                                                                                                             |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flex items-center justify-between gap-2`                                      | `{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: spacing['2'] }`                                                    |
| `flex-col`, `flex-1`, `shrink-0`                                               | `flexDirection: 'column'`, `flex: 1`, `flexShrink: 0`                                                                                              |
| `grid grid-cols-3 gap-4`                                                       | `{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: spacing['4'] }`                                                         |
| `p-4`, `px-3`, `py-2`, `pt-1`                                                  | `paddingBlock: spacing['4'], paddingInline: spacing['4']`, `paddingInline: spacing['3']`, `paddingBlock: spacing['2']`, `paddingTop: spacing['1']` |
| `m-2`, `mx-auto`, `-mt-1`                                                      | `marginBlock: spacing['2'], marginInline: spacing['2']`, `marginInline: 'auto'`, `marginTop: \`calc(-1 * ${spacing['1']})\``                       |
| `w-full`, `max-w-md`, `h-10`, `size-6`                                         | `width: '100%'`, `maxWidth: '28rem'`, `height: spacing['10']`, `width/height: spacing['6']`                                                        |
| `text-sm font-medium leading-6`                                                | `fontSize: fontSize.base, fontWeight: fontWeight.medium, lineHeight: lineHeight.normal`                                                            |
| `text-gray-500`, `text-red-600`                                                | `color: colors.fgMuted`, `color: colors.destructive`                                                                                               |
| `bg-white`, `bg-gray-50`, `bg-brand-600`                                       | `backgroundColor: colors.bgBase / colors.bgSubtle / colors.primary`                                                                                |
| `border border-gray-200`                                                       | `borderWidth: '1px', borderStyle: 'solid', borderColor: colors.border`                                                                             |
| `border-b`, `divide-y`                                                         | `borderBottomWidth: '1px' …`; `divide-y` → border on each child                                                                                    |
| `rounded-md`, `rounded-full`                                                   | `borderRadius: radii.md`, `borderRadius: radii.full`                                                                                               |
| `shadow-sm`, `shadow-lg`                                                       | `boxShadow: shadows.xs`, `boxShadow: shadows.lg`                                                                                                   |
| `hover:bg-gray-100`                                                            | `backgroundColor: { default: …, ':hover': colors.bgMuted }`                                                                                        |
| `focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none` | `boxShadow: { default: 'none', ':focus-visible': shadows.ring }, outline: 'none'`                                                                  |
| `disabled:opacity-50 disabled:pointer-events-none`                             | `opacity: { default: 1, ':disabled': 0.5 }, pointerEvents: { default: 'auto', ':disabled': 'none' }`                                               |
| `md:flex-row`, `lg:grid-cols-4`                                                | `flexDirection: { default: 'column', '@media (min-width: 768px)': 'row' }`                                                                         |
| `dark:bg-gray-900`                                                             | delete; tokens flip. Custom colors: `[DARK]` branch in a custom token                                                                              |
| `truncate`                                                                     | `overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'`                                                                               |
| `sr-only`                                                                      | `VisuallyHidden`                                                                                                                                   |
| `transition-colors duration-150`                                               | `transitionProperty: 'color, background-color, border-color', transitionDuration: '150ms'` (`motion.*` are constants; see `00-matix-api.md`)       |
| `animate-spin`                                                                 | `Spinner` or `stylex.keyframes`                                                                                                                    |
| `group-hover:*`, `peer-*`                                                      | not supported; restructure or use `:hover` on the element itself                                                                                   |
| arbitrary values `w-[320px]`                                                   | literal `width: '320px'`                                                                                                                           |
| `@apply` in CSS                                                                | a `stylex.create` key                                                                                                                              |
| `cn(base, cond && 'x')`, `twMerge`, `cva`                                      | `stylex.props(styles.base, cond && styles.x)`; `cva` variants → one key per variant                                                                |

## Cascade

Tailwind v3 `@tailwind base` (preflight) is **unlayered** → `useCSSLayers: false`.
Tailwind v4 wraps everything in `@layer theme, base, components, utilities` → StyleX
`useCSSLayers: true` is fine, and StyleX's layer must come after Tailwind's in the
stylesheet order (import the StyleX output after `@import "tailwindcss"`).

Keep preflight until Phase 7; matix needs `box-sizing: border-box` and no default
margins on `body`.

## Coexistence rules

- No Tailwind classes on matix components (they have no `className`). Wrap in a `div`
  when you must position something with utilities during the transition.
- Tailwind may stay for non-matix layout if the team wants it. The recommended end state
  is one system (StyleX) so the agentic guardrails apply everywhere.

## Clean up (Phase 7)

If Tailwind is no longer used: remove `tailwindcss`, `@tailwindcss/*`, the config, the
`@tailwind` / `@import "tailwindcss"` lines, `postcss` plugins for it, `clsx`,
`tailwind-merge`, `cva`, `tailwind-variants`, and the headless primitive packages that
no code imports. Add a 5-line reset to `globals.css`.
