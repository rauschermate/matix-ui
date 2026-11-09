# The target: matix/ui API

This is the inventory of what you migrate to. Read it once in Phase 0 and come back
whenever you need a prop name or a token.

## Packages

| Package                 | Role                                                             | Peer of                                                    |
| ----------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------- |
| `@matix/components`     | 44 styled components on Base UI                                  | `@base-ui/react`, `@stylexjs/stylex`, `react`, `react-dom` |
| `@matix/tokens`         | Design tokens (`defineVars` / `defineConsts`) and bundled themes | `@stylexjs/stylex`                                         |
| `@matix/core`           | `sx()` helper, `MatixProvider`, animation presets, hooks         | `@stylexjs/stylex`, `react`                                |
| `@matix/charts`         | 10 SVG charts, zero dependencies                                 | `@stylexjs/stylex`, `react`                                |
| `@tanstack/react-table` | Optional peer, only for `DataTable`                              |                                                            |

Versions the library is built and tested against: React 19 (18 declared), StyleX 0.18,
Base UI 1.0.0-rc.

matix ships StyleX source. The consumer's StyleX compiler must process `@matix/*`
packages (see `01-setup-stylex.md`).

## Conventions

- **Entry-point imports.** `import { Button } from '@matix/components/button'`. Every
  component has its own entry: `@matix/components/<kebab-name>`.
- **Tokens** come from exact paths: `@matix/tokens/colors.stylex`,
  `@matix/tokens/seeds.stylex`, `@matix/tokens/spacing.stylex`,
  `@matix/tokens/radii.stylex`, `@matix/tokens/typography.stylex`,
  `@matix/tokens/shadows.stylex`, `@matix/tokens/surface.stylex`,
  `@matix/tokens/motion.stylex`, `@matix/tokens/z-index.stylex`,
  `@matix/tokens/charts.stylex`. The barrel `@matix/tokens` also exports them, but
  StyleX cannot follow a re-export: a token imported through the barrel compiles to a
  variable name that nothing defines. Always import from the exact path.
- **Compile-time constants stay in the library.** `motion`, `zIndex` and `hooks` are
  `defineConsts`. The published package ships their plain string values, so they work
  at runtime (`style={{ transitionDuration: motion.durationNormal }}`) and in theme CSS,
  but not inside your own `stylex.create()` — the StyleX compiler cannot inline a
  constant it did not compile. Write the literal value there instead.
- **`sx` prop.** Every styled component (and every styled sub-part) accepts
  `sx?: StyleXStyles`. It is composed after the internal styles, so it wins. Pass one
  style or an array: `sx={[styles.a, cond && styles.b]}`.
- **No `className`, no `style`** on styled matix surfaces. Exceptions: `Table.Row`,
  `Table.Cell`, `Table.Body` accept `style` for computed values (virtualizers); `Skeleton`
  docs use `style` for width/height. Unstyled composition parts (`Dialog.Trigger`,
  `Drawer.Trigger`, `Portal`) forward native props.
- **Polymorphism** uses Base UI's `render` prop, not `as`/`component`/`asChild`:
  `<Button render={<Link href="/x" />}>Go</Button>`. A `render` element with an `href`
  keeps its link role (no `role="button"`), and Button and IconButton infer
  `nativeButton={false}` for it. `Breadcrumb.Link` takes `render` too (`asChild` is
  deprecated).
  `<Drawer.Trigger render={<Button variant="outline" />}>Open</Drawer.Trigger>`.
- **Controlled and uncontrolled.** Value props follow `value` / `defaultValue` /
  `onValueChange(value)`; open state is `open` / `defaultOpen` / `onOpenChange(open)`;
  booleans are `checked` / `defaultChecked` / `onCheckedChange(checked, event)`.
- **Icons.** matix does not ship icons. Use any SVG icon set (lucide-react is used in the
  docs). Pass `size="1em"` so the icon follows the component font size.
- **Server components.** These have no `"use client"` and ship no JS: Badge, Card,
  Separator, Skeleton, Spinner, Kbd, Code, Avatar, AlertBanner, Table, VisuallyHidden.
- **Layout and typography.** matix has no Box, Stack, Flex, Grid, Container, Text, or
  Heading. Use semantic HTML plus `stylex.create` with tokens (see
  `04-component-playbook.md`).
- **Files.** `stylex.defineVars` and `stylex.createTheme` calls must live in files named
  `*.stylex.ts`. `stylex.create` and `stylex.keyframes` can live anywhere the compiler
  runs.

## Components

Props marked `sx` accept a StyleX override. All components forward unlisted native or
Base UI props.

### Foundation

| Component        | Import                              | Props and parts                                                                                                                                                                                                                                                           |
| ---------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`         | `@matix/components/button`          | `variant`: `solid` (default) `outline` `ghost` `soft` `link` `destructive`; `size`: `xs` `sm` `md` (default) `lg`; `disabled`; `type` (default `button`); `render` (a link keeps its link role), `nativeButton` (inferred `false` for a link); `sx`                       |
| `IconButton`     | `@matix/components/icon-button`     | `aria-label` (required); `variant`: `solid` `outline` `ghost` (default) `soft`; `size`: `xs` `sm` `md` `lg`; `count` (notification count in the corner, `99+` cap, hidden from assistive tech, so put it in `aria-label`); `render`; square; icon child with `size="1em"` |
| `Toggle`         | `@matix/components/toggle`          | `pressed` / `defaultPressed` / `onPressedChange`; `size`: `sm` `md` `lg`; `disabled`                                                                                                                                                                                      |
| `Badge`          | `@matix/components/badge`           | `variant`: `solid` `outline` `soft` (default) `success` `warning` `info` `destructive`; `size`: `sm` `md` `lg`; `icon`; forwards `<span>` attributes (`aria-hidden`, `id`, `data-*`)                                                                                      |
| `Avatar`         | `@matix/components/avatar`          | `src`, `alt`, `fallback` (initials), `size`: `sm` `md` `lg`                                                                                                                                                                                                               |
| `Separator`      | `@matix/components/separator`       | `orientation`: `horizontal` `vertical`; `spacing`: `none` `sm` `md` `lg` `xl`; `decorative`                                                                                                                                                                               |
| `Skeleton`       | `@matix/components/skeleton`        | `variant`: `text` `circular` `rectangular` `rounded`; `width`, `height`                                                                                                                                                                                                   |
| `Spinner`        | `@matix/components/spinner`         | `size`: `sm` `md` `lg` `xl`; `label` (screen-reader text)                                                                                                                                                                                                                 |
| `VisuallyHidden` | `@matix/components/visually-hidden` | children hidden visually, readable by assistive tech                                                                                                                                                                                                                      |

Button sizes (approximate control height with the default 14px base): `xs` 28px, `sm`
32px, `md` 36px, `lg` 40px. Input sizes: `sm` 32px, `md` 36px, `lg` 40px.

### Forms

| Component           | Import                                | Props and parts                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Input`             | `@matix/components/input`             | native input props; `size`: `sm` `md` `lg`; `prefix`, `suffix` (ReactNode adornments); invalid state comes from `Field` `error`                                                                                                                                                                                                                                                      |
| `Textarea`          | `@matix/components/textarea`          | native textarea props; `autoResize`; `invalid`                                                                                                                                                                                                                                                                                                                                       |
| `NumberField`       | `@matix/components/number-field`      | `value` / `defaultValue` / `onValueChange(number)`; `min`, `max`, `step`, `disabled`                                                                                                                                                                                                                                                                                                 |
| `Checkbox`          | `@matix/components/checkbox`          | `label`; `checked` / `defaultChecked` / `onCheckedChange(checked, event)`; `indeterminate`; `disabled`                                                                                                                                                                                                                                                                               |
| `Switch`            | `@matix/components/switch`            | `label`; `description` (helper text, wired to `aria-describedby`); `checked` / `defaultChecked` / `onCheckedChange(checked, event)`; `disabled`                                                                                                                                                                                                                                      |
| `RadioGroup`        | `@matix/components/radio-group`       | `options: { value, label, disabled? }[]` or `RadioItem` children (`value`, `label`, `disabled`); `orientation`: `vertical` `horizontal`; `value` / `defaultValue` / `onValueChange`                                                                                                                                                                                                  |
| `Select`            | `@matix/components/select`            | `options: { value, label }[]` or children `SelectItem` (`value`, `disabled`), `SelectGroup` (`label`), `SelectSeparator`; `placeholder`; `size`: `sm` `md` (default) `lg` (same heights as Input); `position`: `align-item` `below`; `value` / `defaultValue` / `onValueChange`; `disabled`. Single selection only. The trigger is `width: 100%`; set a width with `sx` in a toolbar |
| `Combobox`          | `@matix/components/combobox`          | `options: { value, label }[]` (required); `value` / `onValueChange`; `inputValue` / `onInputChange`; `placeholder`; `emptyMessage`; `disabled`. Single selection                                                                                                                                                                                                                     |
| `Slider`            | `@matix/components/slider`            | `value` / `defaultValue` / `onValueChange(number)`; `min`, `max`, `step`; `orientation`; single thumb only                                                                                                                                                                                                                                                                           |
| `Field`             | `@matix/components/field`             | `label`, `description`, `error` (sets the child invalid), `required`; wraps one control                                                                                                                                                                                                                                                                                              |
| `Form`              | `@matix/components/form`              | native `<form noValidate>` with a vertical stack; `onSubmit`                                                                                                                                                                                                                                                                                                                         |
| `Calendar`          | `@matix/components/calendar`          | `value` / `defaultValue` / `onValueChange(Date \| null)`; `minDate`, `maxDate`, `isDateDisabled`, `weekStartsOn`                                                                                                                                                                                                                                                                     |
| `DatePicker`        | `@matix/components/date-picker`       | Calendar props plus `placeholder`, `disabled`, `formatValue`, `aria-label`                                                                                                                                                                                                                                                                                                           |
| `DateRangePicker`   | `@matix/components/date-range-picker` | `value` / `defaultValue` / `onValueChange({ from, to })`; Calendar constraints; `placeholder`, `formatValue`                                                                                                                                                                                                                                                                         |
| `DateRangeCalendar` | `@matix/components/date-range-picker` | inline range calendar (same entry as `DateRangePicker`)                                                                                                                                                                                                                                                                                                                              |

Dates are plain `Date` objects. There is no time picker, multi-select, tag input,
range slider, OTP input, file upload, or rating component.

### Overlays

Every overlay is a compound component with Base UI parts. `Portal` renders in
`document.body` by default. Enter and exit animations are built in and respect
`prefers-reduced-motion`; `MatixProvider animate={false}` turns them off.

| Component     | Import                           | Parts                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Dialog`      | `@matix/components/dialog`       | `Root` (`open`, `onOpenChange`, `modal`), `Trigger`, `Portal`, `Backdrop`, `Popup`, `Title`, `Description`, `Close`                                                                                                                                                                                                                                                                                                                                                             |
| `AlertDialog` | `@matix/components/alert-dialog` | same as Dialog plus `Actions` (flex row for buttons)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `Drawer`      | `@matix/components/drawer`       | `Root` (`open`, `defaultOpen`, `onOpenChange`, `modal`), `Trigger` (`render`), `Portal`, `Backdrop`, `Popup` (`side`: `left` `right` (default) `top` `bottom`), `Title`, `Description`, `Close`                                                                                                                                                                                                                                                                                 |
| `Popover`     | `@matix/components/popover`      | `Root`, `Trigger`, `Portal`, `Positioner` (`side`, `align`), `Popup` (`arrow`), `Title`, `Description`, `Close`                                                                                                                                                                                                                                                                                                                                                                 |
| `Tooltip`     | `@matix/components/tooltip`      | `Root` (`delay` 200, `closeDelay`), `Trigger`, `Portal`, `Positioner` (`side` default `top`, `align`), `Popup` (`arrow` default true)                                                                                                                                                                                                                                                                                                                                           |
| `Menu`        | `@matix/components/menu`         | `Root`, `Trigger`, `Portal`, `Positioner` (`side`, `align`), `Popup`, `Item` (`destructive`, `disabled`), `Separator`, `Group`, `GroupLabel`, `CheckboxItem` (+`CheckboxItemIndicator`), `RadioGroup`, `RadioItem` (+`RadioItemIndicator`), `SubmenuTrigger`                                                                                                                                                                                                                    |
| `Toast`       | `@matix/components/toast`        | `ToastProvider` (`position`: `top-left` `top-center` `top-right` `bottom-left` `bottom-center` `bottom-right` (default); `maxToasts` (3); `duration` (5000); `toaster`). `useToast()` and `createToaster()` → `toast({ title, description, variant, duration, action: { label, onClick }, priority, id })` returns id, `update(id, options)`, `dismiss(id)`, `promise(promise, { loading, success, error })`. `variant`: `default` `info` `success` `warning` `error` `loading` |

There is no context menu, hover card, menubar, command palette, or non-modal
"persistent" drawer.

### Navigation

| Component        | Import                              | Parts and props                                                                                                                                                                                                                                     |
| ---------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tabs`           | `@matix/components/tabs`            | `Root` (`value` / `defaultValue` / `onValueChange`), `List` (`variant`: `line` (default) `pill`; `activateOnFocus`, default `true`: arrow keys select), `Tab` (`value`, `disabled`, `variant` overrides the List), `Panel` (`value`). String values |
| `Accordion`      | `@matix/components/accordion`       | `Root` (`type`: `single` `multiple`; `value` / `defaultValue` / `onValueChange` as **index arrays** `number[]`; `collapsible`), `Item` (`disabled`), `Header`, `Trigger`, `Panel`                                                                   |
| `Collapsible`    | `@matix/components/collapsible`     | `Root` (`open` / `defaultOpen` / `onOpenChange`, `disabled`), `Trigger`, `Panel`                                                                                                                                                                    |
| `Breadcrumb`     | `@matix/components/breadcrumb`      | `Breadcrumb` (nav), `List`, `Item`, `Link` (`href`, `render`; `asChild` is deprecated), `Page`, `Separator`, `Ellipsis`                                                                                                                             |
| `Pagination`     | `@matix/components/pagination`      | `Pagination`, `List`, `Item`, `Link` (`href`, `active`), `Previous`, `Next` (`href`, `disabled`), `Ellipsis`. Link-based; you own the page state                                                                                                    |
| `NavigationMenu` | `@matix/components/navigation-menu` | `Root` (`value`, `delay`), `List`, `Item`, `Trigger`, `Content`, `Link` (`href`, `active`), `Portal`, `Positioner` (`sideOffset`), `Popup`, `Viewport`                                                                                              |
| `ScrollArea`     | `@matix/components/scroll-area`     | `Root`, `Viewport`, `Scrollbar` (`orientation`), `Thumb`, `Corner`                                                                                                                                                                                  |

### Feedback and display

| Component     | Import                           | Props and parts                                                                                                                                       |
| ------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AlertBanner` | `@matix/components/alert-banner` | `variant`: `info` (default) `warning` `error` `success`; `title`, `description`; children = action slot                                               |
| `Progress`    | `@matix/components/progress`     | `value` (omit for indeterminate), `max`, `size`: `sm` `md` `lg`; `label`, `showValue`. Linear only                                                    |
| `Card`        | `@matix/components/card`         | `variant`: `default` `elevated` `ghost`; parts `Header`, `Title` (h3), `Description`, `Body`, `Footer`                                                |
| `Table`       | `@matix/components/table`        | `contained` (bordered wrapper, default true), `caption`; parts `Head`, `Body`, `Foot`, `Row` (`hoverable`, `selected`), `Header` (`sortable`), `Cell` |
| `DataTable`   | `@matix/components/data-table`   | `table` (TanStack instance), `toolbar`, `pagination`, `renderBody`                                                                                    |
| `Kbd`         | `@matix/components/kbd`          | `Kbd`; `Kbd.Group` (`keys`, `separator`)                                                                                                              |
| `Code`        | `@matix/components/code`         | inline `Code` (`size`); `Code.Block`                                                                                                                  |

### Charts (`@matix/charts`)

Entries: `line-chart`, `area-chart`, `bar-chart`, `sparkline`, `pie-chart`,
`radial-bar-chart`, `radar-chart`, `funnel-chart`, `treemap`, `sankey`.

Shared props: `width`, `initialWidth`, `height` (280), `showTooltip`, `showLegend`,
`animate`, `formatters`, `label`, `showLabel`, `sx`. Cartesian charts take
`series: { id, label, data }[]` (line/area: `data: { x, y }[]`; bar: `categories` plus
`data: number[]`). Pie takes `data: { id, label, value }[]` with `innerRadius` for a
donut. Colors come from `charts.series1..8` tokens through `colorIndex`.

## Tokens

All values are the light default; dark values follow `prefers-color-scheme: dark`;
forced-colors values map to system keywords. Themeable tokens are `defineVars`
(overridable with `stylex.createTheme`). `motion` and `zIndex` are `defineConsts`:
inlined at compile time and not themeable.

### Seeds (`seeds`, themeable)

One seed per color family. Override a seed and the whole family follows (hover, active,
tinted background, on-color) through `color-mix()` at paint time.

| Token         | Light     | Dark      |
| ------------- | --------- | --------- |
| `primary`     | `#18181b` | `#fafafa` |
| `destructive` | `#c41c1c` | `#f87171` |
| `success`     | `#166534` | `#4ade80` |
| `warning`     | `#92400e` | `#fbbf24` |
| `info`        | `#1e40af` | `#60a5fa` |

### Colors (`colors`, themeable)

| Group      | Tokens                                                                                                                                                     | Light defaults                             |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Background | `bgBase`, `bgSubtle`, `bgMuted`, `bgInverse`                                                                                                               | `#ffffff`, `#f4f4f5`, `#e4e4e7`, `#09090b` |
| Foreground | `fgBase`, `fgSubtle`, `fgMuted`, `fgInverse`                                                                                                               | `#09090b`, `#3f3f46`, `#71717a`, `#fafafa` |
| Primary    | `primary`, `onPrimary`, `primaryHover`, `primaryActive`                                                                                                    | derived from `seeds.primary`               |
| Semantic   | `destructive`, `destructiveHover`, `destructiveActive`, `onDestructive`, `destructiveBg`, `success`, `successBg`, `warning`, `warningBg`, `info`, `infoBg` | derived from seeds; `*Bg` is an 8% tint    |
| Border     | `border`, `borderSubtle`, `borderStrong`, `borderFocus`                                                                                                    | `#e4e4e7`, `#f4f4f5`, `#a1a1aa`, `#18181b` |
| Overlay    | `overlay`                                                                                                                                                  | `rgba(0,0,0,0.5)` (dark `0.75`)            |

Pin a derived token (for example `primaryHover`) only when the design needs a value the
derivation does not produce.

### Surface (`surface`, themeable)

Read by Card, Dialog, Popover, Menu, Toast, Drawer, Select popup.

| Token         | Default                  |
| ------------- | ------------------------ |
| `bg`          | `#ffffff` / `#09090b`    |
| `bgSubtle`    | `#f4f4f5` / `#18181b`    |
| `blur`        | `none` (backdrop-filter) |
| `borderColor` | `#e4e4e7` / `#27272a`    |
| `borderWidth` | `1px`                    |
| `shadow`      | `none`                   |
| `innerGlow`   | `none`                   |

### Spacing (`spacing`, themeable, 4px grid)

Keys `'0'`, `'0.5'`, `'1'`, `'1.5'`, `'2'`, `'2.5'`, `'3'`, `'3.5'`, `'4'`, `'5'`, `'6'`,
`'7'`, `'8'`, `'9'`, `'10'`, `'12'`, `'14'`, `'16'`, `'20'`, `'24'` = 0, 2, 4, 6, 8, 10,
12, 14, 16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 80, 96 px. Same scale as Tailwind and
Chakra.

### Radii (`radii`, themeable)

`none` 0, `xs` 2, `sm` 4, `md` 6, `lg` 8, `xl` 12, `2xl` 16, `full` 9999 px. Buttons and
inputs use `md` (extra-small buttons `sm`), cards `lg`, dialogs `xl`.

### Typography (themeable)

- `fontSize`: `xs` 12, `sm` 13, `base` 14, `md` 15, `lg` 16, `xl` 18, `2xl` 20, `3xl` 24,
  `4xl` 30, `5xl` 36 px. Components use `base` for body text.
- `fontWeight`: `normal` 400, `medium` 500, `semibold` 600, `bold` 700.
- `lineHeight`: `none` 1, `tight` 1.25, `snug` 1.375, `normal` 1.5, `relaxed` 1.625.
- `letterSpacing`: `tight` -0.025em, `normal` 0, `wide` 0.025em.
- `fontFamily`: `sans` (system stack), `mono`.

### Shadows (`shadows`, themeable)

`xs`, `sm`, `md`, `lg`, `xl` elevation; `ring` and `ringDestructive` focus rings
(2px offset ring pairs).

### Motion (`motion`, constants)

`durationInstant` 0, `durationFast` 100, `durationNormal` 150, `durationModerate` 200,
`durationSlow` 250, `durationLazy` 500 ms; `easingEnter`, `easingExit`,
`easingDefault`, `easingSpring`, `easingIOS`.

### Z-index (`zIndex`, constants)

`base` 0, `raised` 1, `dropdown` 1000, `sticky` 1100, `overlay` 1300, `modal` 1400,
`popover` 1500, `tooltip` 1600, `toast` 1700.

### Charts (`charts`, themeable)

`series1` … `series8` plus axis and grid colors.

### Component hooks (`--mtx-*` CSS custom properties)

Bundled material themes style Button, Field (Input/Textarea), Switch, Slider, and
Progress through plain CSS custom properties that components read with `var()`. A
theme can set them in a stylesheet scoped to `[data-theme='<id>']`. The full manifest is
`hooks` in `@matix/tokens/hooks.stylex`. The ones a "keep my look" migration uses most:

| Hook                                                                                                                                                           | What it paints                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `--mtx-btn-soft-bg`, `--mtx-btn-soft-bg-hover`, `--mtx-btn-soft-bg-active`, `--mtx-btn-soft-color`, `--mtx-btn-soft-border`                                    | the `soft` button (use for "secondary" buttons) |
| `--mtx-btn-destructive-bg`, `--mtx-btn-destructive-bg-hover`, `--mtx-btn-destructive-bg-active`, `--mtx-btn-destructive-color`, `--mtx-btn-destructive-border` | the `destructive` button (a tint, as in shadcn) |
| `--mtx-btn-outline-border`, `--mtx-btn-outline-color`                                                                                                          | the `outline` button                            |
| `--mtx-btn-ghost-color`                                                                                                                                        | the `ghost` button                              |
| `--mtx-btn-link-color`, `--mtx-btn-link-decoration`                                                                                                            | the `link` button                               |
| `--mtx-btn-shadow`, `--mtx-btn-shadow-hover`, `--mtx-btn-image`                                                                                                | button elevation and gradient                   |
| `--mtx-field-border-color`, `--mtx-field-border-width`, `--mtx-field-ring`, `--mtx-field-shadow`                                                               | inputs and textareas                            |
| `--mtx-switch-image-checked`, `--mtx-switch-shadow`                                                                                                            | switch                                          |
| `--mtx-slider-track-image`, `--mtx-slider-thumb-shadow`                                                                                                        | slider                                          |
| `--mtx-progress-image`                                                                                                                                         | progress bar fill                               |
| `--mtx-tabs-pill-list-image`, `--mtx-tabs-pill-list-shadow`, `--mtx-tabs-pill-list-backdrop`                                                                   | the `pill` tabs trough                          |
| `--mtx-tabs-pill-image`, `--mtx-tabs-pill-shadow`                                                                                                              | the selected `pill` tab                         |

## Themes

- **Swiss** is the default: the base tokens are the Swiss theme. Nothing to install.
- **Modern, Liquid Glass, Skeuomorphic, Claymorphic** need two things on the same element
  or an ancestor: the stylesheet and the StyleX token overrides.

```tsx
import '@matix/tokens/themes/liquid-glass.css';
import { liquidGlassTokens } from '@matix/tokens/themes/liquid-glass.theme';
import * as stylex from '@stylexjs/stylex';

<body data-theme="liquid-glass" {...stylex.props(...liquidGlassTokens)}>
```

Replace `liquid-glass`/`liquidGlassTokens` with `modern`/`modernTokens`,
`skeuomorphic`/`skeuomorphicTokens`, or `claymorphic`/`claymorphicTokens`. Import the `.theme` module directly, never through a
barrel.

- **Density**: `<MatixProvider density="compact">` (or `"comfortable"`) from
  `@matix/core`, or spread the token tuples from `@matix/tokens/themes/density-compact`
  / `density-comfortable` into `stylex.props`.
- **Custom theme**: `stylex.createTheme(seeds | colors | radii | ..., overrides)` in a
  `*.stylex.ts` file, then `<div {...stylex.props(theme)}>`. See
  `02-tokens-and-themes.md`.

## `MatixProvider` (`@matix/core`)

Optional. Read only by overlay components. Props: `animate?: boolean` (force animations
off), `density?: 'compact' | 'regular' | 'comfortable'`.

## `sx()` helper (`@matix/core`)

`sx(...styles)` returns a className string from StyleX styles. Use it when you must hand
a class name to a third-party element. Prefer `stylex.props(...)` on your own elements.

## What matix does not have (v0.1)

Context menu, menubar, toggle group, toolbar, hover card, command palette, aspect ratio,
standalone Label, sidebar shell, stepper, OTP input, checkbox group, meter, chip with
delete, carousel, resizable panels, rating, tree view, timeline, transfer, upload,
image, list, stat, typography components, layout primitives, time picker,
multi-select, tag input, range slider, circular progress, notification badge (count
dot), FAB, speed dial.

For each gap the playbook gives one of three answers: compose from matix parts, keep
the old component in place (log it), or write an app-level component with StyleX and
matix tokens.
