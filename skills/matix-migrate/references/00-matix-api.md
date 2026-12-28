# The target: matix/ui API

This is the inventory of what you migrate to. Read it once in Phase 0 and come back
whenever you need a prop name or a token.

## Packages

| Package                 | Role                                                             | Peer of                                                    |
| ----------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------- |
| `@matixui/components`   | 44 styled components on Base UI                                  | `@base-ui/react`, `@stylexjs/stylex`, `react`, `react-dom` |
| `@matixui/tokens`       | Design tokens (`defineVars` / `defineConsts`) and bundled themes | `@stylexjs/stylex`                                         |
| `@matixui/core`         | `sx()` helper, `MatixProvider`, animation presets, hooks         | `@stylexjs/stylex`, `react`                                |
| `@matixui/charts`       | 10 SVG charts, zero dependencies                                 | `@stylexjs/stylex`, `react`                                |
| `@tanstack/react-table` | Optional peer v9, only for `DataTable`                           |                                                            |

Peer ranges: React and React DOM `>=18.2.0 <20.0.0`, `@stylexjs/stylex`
`>=0.19.0 <0.20.0`, `@base-ui/react` `>=1.9.0 <2.0.0`, `@tanstack/react-table`
`>=9.0.0 <10.0.0` (optional). The repo builds and tests against React 19.

The packages ship compiled JavaScript and a precompiled `dist/globals.css` each. Import
`@matixui/components/globals.css` (and `@matixui/charts/globals.css` with charts) once in
the app entry; that alone styles the components. The app needs the StyleX compiler only
for its own `stylex.create`, `createTheme`, and `sx` styles (see `01-setup-stylex.md`).

## Conventions

- **Entry-point imports.** `import { Button } from '@matixui/components/button'`. Every
  component has its own entry: `@matixui/components/<kebab-name>`.
- **Tokens** come from exact paths: `@matixui/tokens/colors.stylex`,
  `@matixui/tokens/seeds.stylex`, `@matixui/tokens/spacing.stylex`,
  `@matixui/tokens/radii.stylex`, `@matixui/tokens/typography.stylex`,
  `@matixui/tokens/shadows.stylex`, `@matixui/tokens/surface.stylex`,
  `@matixui/tokens/motion.stylex`, `@matixui/tokens/z-index.stylex`,
  `@matixui/tokens/charts.stylex`. The barrel `@matixui/tokens` also exports them, but
  StyleX cannot follow a re-export: a token imported through the barrel compiles to a
  variable name that nothing defines. Always import from the exact path.
- **Compile-time constants stay in the library.** `motion`, `zIndex` and `hooks` are
  `defineConsts`. The published package ships their plain string values, so they work
  at runtime (`style={{ transitionDuration: motion.durationNormal }}`) and in theme CSS,
  but not inside your own `stylex.create()` — the StyleX compiler cannot inline a
  constant it did not compile. Write the literal value there instead.
- **`sx` prop.** Every styled component (and every styled sub-part) accepts
  `sx?: StyleXStyles`. It is composed after the internal styles, so it wins for the same
  property. Pass one style or an array: `sx={[styles.a, cond && styles.b]}`. A StyleX
  dynamic style works too (`sx={styles.tone(label.color)}`): the part sets the class
  and the inline value on its element.
- **`sx` uses longhands.** matix styles set longhands (`paddingBlock`,
  `paddingInline`, `marginBottom`, `borderTopWidth`). StyleX treats a shorthand as a
  different property and gives longhands a higher priority, so `sx={{ padding }}` or
  `{ margin }` loses to the matix longhand. Write `paddingBlock` and `paddingInline`,
  `marginBlock` and `marginInline` (or the single sides) in `sx` styles.
- **The compiler drops some shorthands with no error**, everywhere: `border` (also
  `borderTop` and the other sides), `background`, `animation`, and `all`. Write
  `borderStyle: 'none'` and `backgroundColor: 'transparent'`.
- **No `className`, no `style`** on styled matix surfaces. Exceptions: `Table.Row`,
  `Table.Cell`, `Table.Body` accept `style` for computed values (virtualizers); `Skeleton`
  docs use `style` for width/height. Unstyled composition parts (`Dialog.Trigger`,
  `Drawer.Trigger`, `Portal`) forward native props. A `className` that still reaches a
  part, from Base UI `render` composition or a `{...stylex.props()}` spread, is added to
  the part's classes and never replaces them. On a conflict the matix value wins, so use
  `sx` to override.
- **Polymorphism** uses Base UI's `render` prop, not `as`/`component`/`asChild`:
  `<Button render={<Link href="/x" />}>Go</Button>`. A `render` element with an `href`
  keeps its link role (no `role="button"`), and Button and IconButton infer
  `nativeButton={false}` for it. `Breadcrumb.Link` takes `render` too (`asChild` is
  deprecated).
  `<Drawer.Trigger render={<Button variant="outline" />}>Open</Drawer.Trigger>`.
  A part with its own look (`Collapsible.Trigger`, `Dialog.Close`, `Popover.Close`) drops
  that look when it gets `render`, so the rendered Button keeps its variant.
- **Controlled and uncontrolled.** Value props follow `value` / `defaultValue` /
  `onValueChange(value)`; open state is `open` / `defaultOpen` / `onOpenChange(open)`;
  booleans are `checked` / `defaultChecked` / `onCheckedChange(checked, event)`.
- **Icons.** matix does not ship icons. Use any SVG icon set (lucide-react is used in the
  docs). Pass `size="1em"` so the icon follows the component font size.
- **Built-in icons.** Some components render their own icon in the Lucide style. Replace
  them with the `icons` prop, an object of elements: `<Select icons={{ trigger:
  <ChevronDown size="1em" />, selected: <Check size="1em" /> }} />`. Keys: Accordion.Trigger,
  Menu.SubmenuTrigger, and NavigationMenu.Trigger `indicator`; AlertBanner `info` `warning` `error` `success`;
  Calendar `previous` `next`; Checkbox `checked` `indeterminate`; Combobox and Select
  `trigger` `selected`; SelectItem `selected`; DataTable `sortAscending` `sortDescending`
  `unsorted`; DatePicker and DateRangePicker `trigger` `previous` `next`; NumberField
  `decrement` `increment`; Pagination.Previous `previous`; Pagination.Next `next`;
  ToastProvider `info` `success` `warning` `error` `loading` `close`. Parts that are only
  an icon (`Dialog.Close`, `Drawer.Close`, `Popover.Close`, Menu indicators,
  `Breadcrumb.Separator`) take the icon as children. There is no global icon setting: wrap
  the component one time in the app. `--mtx-icon-stroke-width` (default `1.75`) sets the
  stroke weight of the built-in icons.
- **Server components.** These have no `"use client"` and ship no JS: Badge, Card,
  Separator, Skeleton, Spinner, Kbd, Code, Avatar, AlertBanner, Table, VisuallyHidden,
  Shimmer.
- **Compound client components in a Server Component.** A Server Component cannot read
  a property of a client component, so `<Tabs.Root>` is `undefined` there. Each part of
  a client compound (Accordion, AlertDialog, ChainOfThought, Chat, Checkpoint, CodeBlock,
  Collapsible, Command, Confirmation, Context, Dialog, Drawer, FileTree, InlineCitation, Menu,
  Message, NavigationMenu, Plan, Popover, PreviewCard, PromptInput, Queue, Reasoning,
  ScrollArea, Sidebar, Sources, StackTrace, Subagent, Suggestion, Tabs, Task, Terminal, TestResults,
  Tool, Tooltip, Trace) is also a named export:
  `Tabs.Root` → `TabsRoot`, `Dialog.Close` → `DialogClose`, `Menu.CheckboxItem` →
  `MenuCheckboxItem`. Use the named parts in a Server Component. Both forms work in a
  client component. The entries and the `@matixui/components` barrel export both.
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

| Component        | Import                                | Props and parts                                                                                                                                                                                                                                                           |
| ---------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`         | `@matixui/components/button`          | `variant`: `solid` (default) `outline` `ghost` `soft` `link` `destructive`; `size`: `xs` `sm` `md` (default) `lg`; `disabled`; `type` (default `button`); `render` (a link keeps its link role), `nativeButton` (inferred `false` for a link); `sx`                       |
| `IconButton`     | `@matixui/components/icon-button`     | `aria-label` (required); `variant`: `solid` `outline` `ghost` (default) `soft`; `size`: `xs` `sm` `md` `lg`; `count` (notification count in the corner, `99+` cap, hidden from assistive tech, so put it in `aria-label`); `render`; square; icon child with `size="1em"` |
| `Toggle`         | `@matixui/components/toggle`          | `pressed` / `defaultPressed` / `onPressedChange`; `size`: `sm` `md` `lg`; `disabled`                                                                                                                                                                                      |
| `Badge`          | `@matixui/components/badge`           | `variant`: `solid` `outline` `soft` (default) `success` `warning` `info` `destructive`; `size`: `sm` `md` `lg`; `icon`; forwards `<span>` attributes (`aria-hidden`, `id`, `data-*`)                                                                                      |
| `Avatar`         | `@matixui/components/avatar`          | `src`, `alt`, `fallback` (initials), `size`: `2xs` (16px) `xs` (20px) `sm` `md` `lg`; `fallbackSx` (fallback colors; `sx` with `borderRadius` reshapes both); HTML attributes go to the root                                                                              |
| `Separator`      | `@matixui/components/separator`       | `orientation`: `horizontal` `vertical`; `spacing`: `none` `sm` `md` `lg` `xl`; `decorative`; HTML attributes go to the `<hr>`                                                                                                                                             |
| `Skeleton`       | `@matixui/components/skeleton`        | `variant`: `text` `circular` `rectangular` `rounded`; `width`, `height`; HTML attributes go to the root                                                                                                                                                                   |
| `Spinner`        | `@matixui/components/spinner`         | `size`: `sm` `md` `lg` `xl`; `label` (screen-reader text, `null` = decorative); HTML attributes go to the root                                                                                                                                                            |
| `VisuallyHidden` | `@matixui/components/visually-hidden` | children hidden visually, readable by assistive tech; HTML attributes (`id` for `aria-describedby`) go to the `<span>`                                                                                                                                                    |

Control heights, measured in the browser with the default tokens:

| Size | Button (every variant), IconButton (square), Toggle | Input, Select, DatePicker, DateRangePicker |
| ---- | --------------------------------------------------- | ------------------------------------------ |
| `xs` | 22px                                                | —                                          |
| `sm` | 27px                                                | 27px                                       |
| `md` | 32px                                                | 32px                                       |
| `lg` | 37px                                                | 37px                                       |

- Each size sets an explicit `height`: font size × `lineHeight.none` + 2 × block padding
  \+ a 1px border on each side. Every Button variant has this height, with a border or
  without one. The height does not change with the font.
- Combobox, NumberField, and Pagination links are 32px, the same as `md`.
- To match another system's control height, set `height` in `sx` or change `spacing`
  in the theme.

### Forms

| Component           | Import                                  | Props and parts                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Input`             | `@matixui/components/input`             | native input props; `size`: `sm` `md` `lg`; `prefix`, `suffix` (ReactNode adornments of any width, in the flow); invalid state comes from `Field` `error`                                                                                                                                                                                                                                                                                                                 |
| `Textarea`          | `@matixui/components/textarea`          | native textarea props; `autoResize`; `invalid`                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `NumberField`       | `@matixui/components/number-field`      | `value` / `defaultValue` / `onValueChange(number)`; `min`, `max`, `step`, `disabled`; `labels` (`decrement`, `increment`, `roleDescription`); `aria-label`/`aria-labelledby`/`aria-describedby` go to the input                                                                                                                                                                                                                                                           |
| `Checkbox`          | `@matixui/components/checkbox`          | `label`; `checked` / `defaultChecked` / `onCheckedChange(checked, event)`; `indeterminate`; `disabled`                                                                                                                                                                                                                                                                                                                                                                    |
| `Switch`            | `@matixui/components/switch`            | `label`; `description` (helper text, wired to `aria-describedby`); `checked` / `defaultChecked` / `onCheckedChange(checked, event)`; `disabled`                                                                                                                                                                                                                                                                                                                           |
| `RadioGroup`        | `@matixui/components/radio-group`       | `options: { value, label, disabled? }[]` or `RadioItem` children (`value`, `label`, `disabled`); `orientation`: `vertical` `horizontal`; `value` / `defaultValue` / `onValueChange`                                                                                                                                                                                                                                                                                       |
| `Select`            | `@matixui/components/select`            | `options: { value, label }[]` or children `SelectItem` (`value`, `disabled`), `SelectGroup` (`label`), `SelectSeparator`; `items` (value → label map; only needed when your own component wraps `SelectItem`); `placeholder`; `size`: `sm` `md` (default) `lg` (same heights as Input); `position`: `align-item` `below`; `value` / `defaultValue` / `onValueChange`; `disabled`. Single selection only. The trigger is `width: 100%`; set a width with `sx` in a toolbar |
| `Combobox`          | `@matixui/components/combobox`          | `options: { value, label }[]` (required); `value` / `onValueChange`; `inputValue` / `onInputChange`; `placeholder`; `emptyMessage`; `disabled`; `labels` (`trigger`). Single selection                                                                                                                                                                                                                                                                                    |
| `Slider`            | `@matixui/components/slider`            | `value` / `defaultValue` / `onValueChange(number)`; `min`, `max`, `step`; `orientation`; `getAriaLabel(index)`, `getAriaValueText`; `aria-*` names go to each thumb                                                                                                                                                                                                                                                                                                       |
| `Field`             | `@matixui/components/field`             | `label`, `description`, `error` (sets the child invalid), `required` (the asterisk also shows when the control has `required`); `labelSx`, `descriptionSx`, `errorSx` part overrides; wraps one control; shows the browser validation message inside `Form`                                                                                                                                                                                                               |
| `Fieldset`          | `@matixui/components/fieldset`          | `legend`, `description`, `error`, `required`, `disabled`; `legendSx`, `descriptionSx`, `errorSx`; groups a RadioGroup or checkboxes (never wrap those in `Field`)                                                                                                                                                                                                                                                                                                         |
| `Form`              | `@matixui/components/form`              | Base UI Form with a vertical stack: validates every Field on submit and focuses the first invalid one; `onSubmit`, `onFormSubmit(values)`, `errors` by Field `name`, `validationMode`, `actionsRef`                                                                                                                                                                                                                                                                       |
| `Calendar`          | `@matixui/components/calendar`          | `value` / `defaultValue` / `onValueChange(Date \| null)`; `minDate`, `maxDate`, `isDateDisabled`, `weekStartsOn`; `labels` (`previousMonth`, `nextMonth`)                                                                                                                                                                                                                                                                                                                 |
| `DatePicker`        | `@matixui/components/date-picker`       | Calendar props plus `placeholder`, `disabled`, `formatValue`, `aria-label`, `aria-labelledby` (both keep the value in the name), `labels` (adds `popup`, `grid`); other button attributes go to the trigger; `size`: `sm` `md` (default) `lg` (same heights as Input)                                                                                                                                                                                                     |
| `DateRangePicker`   | `@matixui/components/date-range-picker` | `value` / `defaultValue` / `onValueChange({ from, to })`; Calendar constraints; `placeholder`, `formatValue`; `aria-label`, `aria-labelledby`, `labels` and trigger attributes as in DatePicker; `size`: `sm` `md` (default) `lg` (same heights as Input)                                                                                                                                                                                                                 |
| `DateRangeCalendar` | `@matixui/components/date-range-picker` | inline range calendar (same entry as `DateRangePicker`)                                                                                                                                                                                                                                                                                                                                                                                                                   |

Dates are plain `Date` objects. There is no time picker, multi-select, tag input,
range slider, OTP input, file upload, or rating component.

### Overlays

Every overlay is a compound component with Base UI parts. `Portal` renders in
`document.body` by default. Enter and exit animations are built in and respect
`prefers-reduced-motion`; `MatixProvider animate={false}` turns them off. Overlays stack
on the `zIndex` scale (see Tokens), so a Select, Menu, Popover, or Combobox that opens
inside a Dialog or Drawer shows above it.

`Close` on Dialog, AlertDialog, and Drawer has two forms. With `render`, it applies no
styles of its own: `<Dialog.Close render={<Button variant="outline" />}>Cancel</Dialog.Close>`
is a footer button. Without `render`, `Dialog.Close` and `Drawer.Close` are the corner X
icon button (`<Dialog.Close />`; children replace the icon). `AlertDialog.Close` is the
corner X only with no `render` and no children.

| Component     | Import                             | Parts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Dialog`      | `@matixui/components/dialog`       | `Root` (`open`, `onOpenChange`, `modal`), `Trigger`, `Portal`, `Backdrop`, `Popup`, `Title`, `Description`, `Close` (`render`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `AlertDialog` | `@matixui/components/alert-dialog` | same as Dialog plus `Actions` (flex row for buttons)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `Drawer`      | `@matixui/components/drawer`       | `Root` (`open`, `defaultOpen`, `onOpenChange`, `modal`), `Trigger` (`render`), `Portal`, `Backdrop`, `Popup` (`side`: `start` `end` (default) `left` `right` `top` `bottom`; `start`/`end` flip in RTL), `Title`, `Description`, `Close` (`render`)                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `Popover`     | `@matixui/components/popover`      | `Root`, `Trigger`, `Portal`, `Positioner` (`side`, `align`), `Popup` (`arrow`), `Title`, `Description`, `Close`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `Tooltip`     | `@matixui/components/tooltip`      | `Provider` (one shared delay: after one tooltip shows, the next opens at once), `Root` (`delay` 200, `closeDelay`), `Trigger`, `Portal`, `Positioner` (`side` default `top`, `align`), `Popup` (`arrow` default true)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `PreviewCard` | `@matixui/components/preview-card` | hover card. `Root` (`open` / `defaultOpen` / `onOpenChange`), `Trigger` (a link: `href`; `delay` 600, `closeDelay` 300; opens on hover and keyboard focus; `render` = another element, which keeps its own styles; without `href` a tap or click opens it), `Portal`, `Positioner` (`side`, `align`, `sideOffset` 8), `Popup` (`arrow`); Tab moves from the trigger into links in the card, then on to the page                                                                                                                                                                                                                                                                                         |
| `Menu`        | `@matixui/components/menu`         | `Root`, `Trigger`, `Portal`, `Positioner` (`side`, `align`), `Popup`, `Item` (`destructive`, `disabled`), `Separator`, `Group`, `GroupLabel`, `CheckboxItem` (+`CheckboxItemIndicator`), `RadioGroup`, `RadioItem` (+`RadioItemIndicator`), `SubmenuRoot`, `SubmenuTrigger` (`icons.indicator`)                                                                                                                                                                                                                                                                                                                                                                                                         |
| `Command`     | `@matixui/components/command`      | ⌘K palette and filtered picker on Base UI Autocomplete. `Root` (`items` flat or `{ value, items }` groups; filters by `label`; `value` / `onValueChange` = query; `filter`, `filteredItems`, `itemToStringValue`; always inline and open, first match highlighted), `Input`, `List` (render function; scrolls past 320px), `Group` (`items`), `GroupLabel`, `Collection` (render function for a group), `Item` (`value`, `onClick` runs on click and Enter, `icon`, `shortcut` = `Kbd` / `Kbd.Group`, `disabled`), `Separator`, `Empty`, `Dialog` (modal near the top, 640px; `open` / `onOpenChange`, `label` default "Command menu"). Picker: `Command.Root` in a `Popover.Popup` with `sx` padding 0 |
| `Toast`       | `@matixui/components/toast`        | `ToastProvider` (`position`: `top-start` `top-center` `top-end` `bottom-start` `bottom-center` `bottom-end` (default), plus physical `left`/`right` forms; `labels` (`region`, `close`); `maxToasts` (3); `duration` (5000); `toaster`). `useToast()` and `createToaster()` → `toast({ title, description, variant, duration, action: { label, onClick }, priority, id })` returns id, `update(id, options)`, `dismiss(id)`, `promise(promise, { loading, success, error })`. `variant`: `default` `info` `success` `warning` `error` `loading`                                                                                                                                                         |

There is no context menu, menubar, or non-modal "persistent" drawer. For a command palette or a menu with a filter input, use `Command`.
For a hover card, use `PreviewCard`.

### Navigation

| Component        | Import                                | Parts and props                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tabs`           | `@matixui/components/tabs`            | `Root` (`value` / `defaultValue` / `onValueChange`; `orientation`: `horizontal` (default) `vertical`), `List` (`variant`: `line` (default) `pill`; `activateOnFocus`, default `true`: arrow keys select), `Tab` (`value`, `disabled`, `variant` overrides the List), `Panel` (`value`). String values                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `Accordion`      | `@matixui/components/accordion`       | `Root` (`multiple`; `value` / `defaultValue` / `onValueChange` as **arrays of item values** `string[]`), `Item` (`value`, `disabled`), `Header`, `Trigger`, `Panel`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `Collapsible`    | `@matixui/components/collapsible`     | `Root` (`open` / `defaultOpen` / `onOpenChange`, `disabled`), `Trigger` (`indicator` = chevron that turns over while open, `icons.indicator`; neither with `render`), `Panel`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `Breadcrumb`     | `@matixui/components/breadcrumb`      | `Breadcrumb` (nav), `List`, `Item`, `Link` (`href`, `render`; `asChild` is deprecated), `Page`, `Separator`, `Ellipsis`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `Pagination`     | `@matixui/components/pagination`      | `Pagination`, `List`, `Item`, `Link` (`href`, `active`), `Previous`, `Next` (`href`, `disabled`), `Ellipsis`. Link-based; you own the page state                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `NavigationMenu` | `@matixui/components/navigation-menu` | `Root` (`value`, `delay`), `List`, `Item`, `Trigger`, `Content`, `Link` (`href`, `active`), `Portal`, `Positioner` (`sideOffset`), `Popup`, `Viewport`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `ScrollArea`     | `@matixui/components/scroll-area`     | `Root`, `Viewport`, `Scrollbar` (`orientation`), `Thumb`, `Corner`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `Sidebar`        | `@matixui/components/sidebar`         | `Root` (`defaultWidth` / `width` / `onWidthChange`: `rail` `compact` `full`, default `full`; `resizable`, default `true`: a drag handle on the edge snaps to the nearest width, arrow keys step, `Enter` toggles the rail; `labels` = handle text), `Header`, `Content` (`nav`), `Footer`, `Section` (`label`; collapsible with a caret unless `collapsible={false}`; `defaultOpen` (default `true`) / `open` / `onOpenChange`), `Item` (`icon`, children = label, truncates; `count`; `href` → link, else button; `render` for a router link; active = `aria-current`; `disabled`), `Group` (indented children). Rail: icons only. Compact: icons and labels. Full adds section labels, groups, and counts. No built-in tooltip or mobile drawer: compose `Tooltip` and `Drawer`. RSC: `SidebarRoot` etc. |

### Feedback and display

| Component     | Import                             | Props and parts                                                                                                                                                                                                                                                                                                                                              |
| ------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AlertBanner` | `@matixui/components/alert-banner` | `variant`: `info` (default) `warning` `error` `success`; `title`, `description`; `srLabel` (hidden variant text, for example "Warning:"); children = action slot; HTML attributes (`role="status"`) go to the root                                                                                                                                           |
| `Progress`    | `@matixui/components/progress`     | `value` (omit for indeterminate), `max`, `size`: `sm` `md` `lg`; `variant`: `default` `success` `warning` `destructive`; `label`, `showValue`. Linear only                                                                                                                                                                                                   |
| `Card`        | `@matixui/components/card`         | `variant`: `default` `elevated` `ghost`; parts `Header` (`divider`), `Title` (`as`, default h3), `Description`, `Action` (top-right header slot), `Body`, `Footer` (`divider`)                                                                                                                                                                               |
| `Table`       | `@matixui/components/table`        | `contained` (border and surface, default true; the scroll container stays), `caption`, `size`: `sm` (dense cell padding) `md`, `selectable` (suppresses text selection for row dragging); parts `Head`, `Body`, `Foot`, `Row` (`hoverable`, `selected`), `Header` (`sortable`), `Cell`. Headers restyle through the `--mtx-table-header-*` custom properties |
| `DataTable`   | `@matixui/components/data-table`   | `table` (TanStack v9 instance from `useTable()`, typed `Table<TFeatures, TData>`), `toolbar`, `pagination`, `renderBody`, `emptyState`, `tableProps`, `sortLabel`, `selection` (a `useRowSelection()` result); column `meta`: `align`, `headerSx`, `cellSx`, `label`, `selectionCell`                                                                        |
| `Kbd`         | `@matixui/components/kbd`          | `Kbd`; `Kbd.Group` (`keys`, `separator`, `label` = spoken name such as "Command K")                                                                                                                                                                                                                                                                          |
| `Code`        | `@matixui/components/code`         | inline `Code` (`size`); `Code.Block`. For a header, line numbers, and a copy button, use `CodeBlock` (AI Elements)                                                                                                                                                                                                                                           |

### AI Elements

| Component        | Import                                 | Props and parts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Shimmer`        | `@matixui/components/shimmer`          | `as`: `span` (default) `p` `div`; `duration` (ms per pass, default 2000); `once` (one pass). Light moves across the text; plain text under reduced motion                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `CodeBlock`      | `@matixui/components/code-block`       | `Root` (`size`: `default` `sm`), `Header`, `Title`, `Actions`, `CopyButton` (`value`, default = the text of `Content`; `labels`, `icons`), `Content` (string = one line each, or `Line` elements; `wrap`, `lineNumbers`, `startLine`, `maxHeight`), `Line` (`variant`: `added` `removed` `highlighted`). No highlighter. `Root` sets `color-scheme` from the forced appearance (`--mtx-color-scheme`), else the OS, so `light-dark()` token colors (Shiki `defaultColor: 'light-dark()'`) need no CSS. RSC: `CodeBlockRoot` etc.                                                                                                                                                                                                                          |
| `Trace`          | `@matixui/components/trace`            | `Root` (list); `Line` (row, `status`: `pending` `running` `done` `error` `skipped` or none, `labels` = hidden status text); `Icon` (default icon per status, children = custom icon); `Title` (shimmers while `running`); `Description`; `Body` (block content under the text, in a `Line`); `Collapsible` (`open` / `defaultOpen` / `onOpenChange`); `Trigger` (row with chevron, `status`, `labels`, `icons.indicator`); `Content` (`keepMounted`, indented nested list with a guide line)                                                                                                                                                                                                                                                              |
| `Reasoning`      | `@matixui/components/reasoning`        | `Root` (`streaming`, `duration` in ms (default: measured from `streaming` start to end), `open` / `defaultOpen` / `onOpenChange`; opens when a stream starts, closes 1 s after it ends, a reader toggle wins from then on, controlled `open` wins over all); `Trigger` (title "Thinking" / "Thought for 5 seconds" / "Thought", `labels` = `thinking` `thought` `thoughtFor(ms)`, `icon`, children = own title); `Content` (muted text, keeps line breaks, `maxHeight` = scroll that follows the stream)                                                                                                                                                                                                                                                  |
| `Sources`        | `@matixui/components/sources`          | `Root` (`open` / `defaultOpen` / `onOpenChange`); `Trigger` (`count` = "Used 3 sources", `icon`, children = own title); `Content` (list); `Source` (`href`, `title`, `icon` = favicon slot, children = line under the title, default host name; opens in a new tab with `rel="noreferrer"`, `labels.newTab`)                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `ChainOfThought` | `@matixui/components/chain-of-thought` | `Root` (`open` / `defaultOpen` / `onOpenChange`); `Header` (summary row, `status`, `labels`, `icon`); `Content` (list); `Step` (`status`: `pending` `running` `done` `error` `skipped`, `label`, `description`, `icon`, `labels`, children = block content); `SearchResults` (wrapped row); `SearchResult` (Badge; a link in a new tab with `href`, default text = host name, `icon`, `labels.newTab`)                                                                                                                                                                                                                                                                                                                                                    |
| `Tool`           | `@matixui/components/tool`             | `Root` (`state`: `input-streaming` `input-available` `approval-requested` `output-available` `output-error` `output-denied`; closed by default, opens on `approval-requested`; `open` / `defaultOpen` / `onOpenChange`); `Header` (Trace trigger: `name` in code style or `title`, `labels` = state text per state, `icon`); `Content` (panel); `Input` (`input`: object = JSON, string as is; `label`, `maxHeight`); `Output` (`output`, children = custom view, `errorText` on `output-error`; `label`, `errorLabel`, `maxHeight`). RSC: `ToolRoot` etc.                                                                                                                                                                                                |
| `Confirmation`   | `@matixui/components/confirmation`     | `Root` (fieldset, `state`: `approval-requested` `approved` `denied`; focus moves to it after a decision); `Title` (legend, names the group); `Request` (shows while `approval-requested`); `Accepted` (`approved`); `Rejected` (`denied`); both take `icon`; `Actions` (shows while `approval-requested`); `Action` (Button, `size="sm"`, `variant="outline"` by default, `solid` for approve). RSC: `ConfirmationRoot` etc.                                                                                                                                                                                                                                                                                                                              |
| `Terminal`       | `@matixui/components/terminal`         | `Root` (`output` string, ANSI codes removed and not rendered as colors; `streaming` = running status and a blinking cursor; `exitCode` not 0 = error status "Exit code 1", 0 = done; `autoScroll`, default true: follows the end while the reader is there; opens when output arrives; `open` / `defaultOpen` / `onOpenChange`); `Header` (Trace trigger: `labels` = `running` `done` `exitCode(code)`, `icon`; holds `Title` and `Status`); `Title` (command in mono with a `prompt`, default `$`); `Status` (status text); `Actions` (sibling of `Header`, not inside it); `CopyButton` (copies the clean output); `Content` (small CodeBlock; `maxHeight`, default 320; `label`, default "Output"). RSC: `TerminalRoot` etc.                           |
| `StackTrace`     | `@matixui/components/stack-trace`      | `Root` (`trace` = V8 stack string, Firefox and Safari `fn@file:line:col` lines too; `onFilePathClick(path, line, column)` makes each path a button; closed by default, `open` / `defaultOpen` / `onOpenChange`); `Header` (error line, `icon`, default children = `Error`); `Error` (default children = `ErrorType` + ": " + `ErrorMessage`); `ErrorType`; `ErrorMessage`; `CopyButton` (sibling of `Header`, copies the raw trace); `Content` (panel, default children = `Frames`); `Frames` (`node_modules` and runtime frames dim, runs of 2+ collapse into "3 internal frames"; `collapseInternal`, `labels.internalFrames(count)`). `parseStack(trace)` returns `{ type, message, frames }`. RSC: `StackTraceRoot` etc.                              |
| `TestResults`    | `@matixui/components/test-results`     | `Root` (`summary`: `{ passed, failed, skipped?, total?, duration? }` in ms); `Header`; `Summary` (counts with a Trace mark each, `labels`); `Duration` ("1.2s", `ms` overrides); `Progress` (segmented `progressbar` with `aria-valuetext`, `label`); `Content` (Trace list); `Suite` (`name`, `status`: `passed` `failed` `skipped` `running` `pending`; failed opens at first; `open` / `defaultOpen` / `onOpenChange`); `SuiteName` (Trace trigger, `labels`, `icon`); `SuiteContent`; `Test` (Trace line: `name`, `status`, `duration` ms, `labels`, `icon`, children under the line); `Error` (`message`, `stack` in a small CodeBlock, `maxHeight`, `label`). RSC: `TestResultsRoot` etc.                                                           |
| `PromptInput`    | `@matixui/components/prompt-input`     | `Root` (form; `status`: `ready` `submitted` `streaming` `error`; `onSubmit({ text }, event)`; `onFiles(files)` from the attach button, a paste, or a drop on the box), `Textarea` (grows to 8 lines; Enter sends, Shift+Enter adds a line), `Attachments`, `Attachment` (`name`, `preview`, `icon`, `onRemove`, `labels.remove`), `Toolbar`, `Tools`, `AttachButton` (`accept`, `multiple`), `Submit` (`onStop`, `labels`, `icons`). The app owns the files. RSC: `PromptInputRoot` etc.                                                                                                                                                                                                                                                                  |
| `Suggestion`     | `@matixui/components/suggestion`       | `Root` (row that scrolls with edge fades; `onSelect(text)`; `wrap` = more lines, a long item wraps its text), `Item` (outline `sm` round `Button`; `value`, default = string children). RSC: `SuggestionRoot`, `SuggestionItem`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `Message`        | `@matixui/components/message`          | `Root` (`from`: `user` (bubble at the inline end) or `assistant` (default, plain prose); `label` = hidden speaker name; `animate` = fade and rise, for a new message only); `Avatar` (small `Avatar`); `Content` (styles plain HTML: headings, lists, links, code, quotes, tables that scroll; elements with a class keep their own look); `Footer` (actions and meta text); `Actions` (`reveal`: `always` `hover`); `Action` (`label` = name and tooltip, `pressed` / `defaultPressed` / `onPressedChange` for a toggle); `CopyButton` (`value`, else the text of `Content`; `labels`, `icons`). No markdown parser: render Markdown with `react-markdown`, and map fences to `CodeBlock` (`../../matix/references/ai-chat.md`). RSC: `MessageRoot` etc. |
| `Chat`           | `@matixui/components/chat`             | `Root` (`autoScroll` = follow new content at the end, default `true`; `actionsRef` → `scrollToEnd(behavior?)`); `Viewport` (focusable scroll region, default name "Conversation"); `Content` (`role="log"`, `aria-relevant="additions"`, `streaming` = `aria-busy`); `Item` (one turn); `EmptyState` (`icon`, `title`, `description`, children in their own group under the text; hides through CSS once `Content` has items); `ScrollButton` (`IconButton`, shows when not at the end, `aria-label`, children = custom icon)                                                                                                                                                                                                                             |
| `Task`           | `@matixui/components/task`             | `Root` (`status`: `pending` `running` `done` `error`; closed at first unless `running`; opens when the status becomes `running`; `open` / `defaultOpen` / `onOpenChange`); `Trigger` (Trace trigger: `title` or children, shimmers while running; `labels` = hidden status text; `icon`); `Content` (list; an item added after the first paint fades in); `Item` (`status`, `labels`, `icon`, children = text); `ItemFile` (inline file chip: `icon`, children = file name in code style). RSC: `TaskRoot` etc.                                                                                                                                                                                                                                           |
| `Plan`           | `@matixui/components/plan`             | `Root` (Card look; `streaming` = title and description shimmer, `aria-busy`; `completed` + `total` = progress bar in the header, `labels.progress(completed, total)`, default "2 of 5 done"; open by default; `open` / `defaultOpen` / `onOpenChange`); `Header`; `Title` (`as`, default h3); `Description`; `Trigger` (ghost `sm` IconButton with a chevron, `aria-label` default "Steps", `icon`); `Content` (list of steps); `Step` (`status`: `pending` `running` `done` `error` `skipped`, `label`, `description`, `icon`, `labels`, children = block content); `Footer`; `Action` (`sm` Button). RSC: `PlanRoot` etc.                                                                                                                               |
| `Queue`          | `@matixui/components/queue`            | `Root`; `Section` (collapsible, open by default; `open` / `defaultOpen` / `onOpenChange`); `SectionTrigger` (`count` shown in a Badge and read as "3 items", `labels.count(n)`, `icon`, children = title); `SectionContent`; `List` (`ul`, scrolls past `maxHeight`, default 320); `Item` (`li`, `status`: `pending` `running` `done` `error` `skipped`, `labels` = hidden status text; done text is struck through); `ItemIndicator` (status icon, children = custom icon); `ItemContent`; `ItemDescription`; `ItemActions` (show on hover, on focus within, and always on touch); `ItemAction` (ghost `sm` IconButton, `aria-label` required). RSC: `QueueRoot` etc.                                                                                    |
| `FileTree`       | `@matixui/components/file-tree`        | `Root` (tree; `expanded` / `defaultExpanded` / `onExpandedChange` = folder paths, list or Set; `selectedPath` / `defaultSelectedPath` / `onSelect(path)`; one tab stop, arrow keys, `Home` / `End`, type-ahead); `Folder` (`path`, `name` = last path segment by default, children = items); `File` (`path`, `name`); `Icon` (children = custom icon); `Name` (children = custom text, `title` = name); `Actions` (inline end of the row, for a status badge). `Icon` / `Name` / `Actions` are direct children of an item. RSC: `FileTreeRoot` etc.                                                                                                                                                                                                       |
| `Checkpoint`     | `@matixui/components/checkpoint`       | `Root` (group named "Checkpoint" with a decorative line); `Icon` (bookmark, children = custom icon); `Trigger` (small ghost `Button`, default text "Restore checkpoint", `tooltip`); `Label` (muted text, for example a time). RSC: `CheckpointRoot` etc.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `Subagent`       | `@matixui/components/subagent`         | `Root` (`status` (required): `pending` `running` `done` `error`; closed by default; `open` / `defaultOpen` / `onOpenChange`); `Header` (Trace trigger: `name`, `model` = Badge, `duration` in ms, `labels`, `icon`); `Content` (panel, `keepMounted`); `Instructions` (task under "Instructions", `label`); `Tools` (Trace list under "Tools", `label`; also holds a `Tool` with `role="listitem"`); `Tool` (`name`, `status`, children = detail); `Output` (`output`: string or JSON in a CodeBlock, children = custom view, `errorText` on `error`, `label`, `errorLabel`, `maxHeight`). RSC: `SubagentRoot` etc.                                                                                                                                       |
| `InlineCitation` | `@matixui/components/inline-citation`  | `Root` (inline span; `open` / `defaultOpen` / `onOpenChange`); `Text` (cited passage, highlighted while the mark is hovered or the card is open); `Trigger` (pill button in the line; `sources` = URLs, text = first host + "+2"; children = own text such as "1"; `delay` 300, `closeDelay` 200; opens on hover, focus, and tap); `Card` (`side`, `align` `start`; list that scrolls above 320 px; Tab moves from the mark into its links); `Source` (`href`, `title`, children = description; new tab, `rel="noreferrer"`, `labels.newTab`); `Quote` (blockquote)                                                                                                                                                                                       |
| `Context`        | `@matixui/components/context`          | model context window, not React Context. `Root` (`usedTokens`, `maxTokens` (0 = unknown), `warningAt` 0.8, `locale`, `currency` `USD`, `labels` (`used`, `tokens`), `open` / `defaultOpen` / `onOpenChange`); `Trigger` (small ghost Button with a ring and the percent; `delay` 300, `closeDelay` 200; warning color from `warningAt`, destructive from 100%; percent not capped); `Content` (card); `Header` (percent, "12.4K / 200K tokens", Progress bar; children replace it); `Body` (`dl`); `Usage` (`label`, `tokens`, `cost`); `Footer` (slot)                                                                                                                                                                                                   |

For a chat screen, read `../../matix/references/ai-chat.md` (skill `matix`). It has the code for the `useChat` mapping, the Markdown renderer, the tool states, the model menu, reasoning, and files. The docs site has the same guide at https://matixui.com/guides/ai-chat.

### Charts (`@matixui/charts`)

Entries: `line-chart`, `area-chart`, `bar-chart`, `sparkline`, `pie-chart`,
`radial-bar-chart`, `radar-chart`, `funnel-chart`, `treemap`, `sankey`.

Shared props: `width`, `initialWidth`, `height` (280), `showTooltip`, `showLegend`,
`animate`, `formatters`, `label`, `showLabel`, `labels` (`ChartLabels`: translated table and legend text), `sx`. Cartesian charts take
`series: { id, label, data }[]` (line/area: `data: { x, y }[]`, where `x` is a number, a
`Date`, or a string category such as a month name; bar: `categories` plus `data: number[]`).
Area adds `fillOpacity` (a number, or a `[top, bottom]` gradient pair). Bar adds
`showValueLabels`, `barRadius` (3), and `maxBarSize`. Pie takes
`data: { id, label, value }[]` with `innerRadius` for a donut. Colors come from
`charts.series1..8` tokens through `colorIndex`. Every chart except Sparkline takes
`palette`: `'categorical'` (default, the eight distinct hues) or `'sequential'` (one hue
in steps, for ordered series such as funnel stages or plan tiers). The sequential hue
is `--mtx-chart-sequential` and falls back to `colors.primary`.

## Tokens

All values are the light default; dark values follow `prefers-color-scheme: dark`;
forced-colors values map to system keywords. Themeable tokens are `defineVars`
(overridable with `stylex.createTheme`). `motion` and `zIndex` are `defineConsts`:
inlined at compile time and not themeable.

### Appearance (`@matixui/tokens/appearance.css`)

Import it once to force light or dark, whatever the OS setting. Then put `class="dark"`
or `class="light"` (or `data-appearance="dark"` / `"light"`) on `<html>` before first
paint. With neither marker, the tokens follow `prefers-color-scheme`. Every token with a
dark branch follows the marker: `seeds`, `colors`, `surface.bg` / `bgSubtle` /
`borderColor`, `shadows`, `charts`, the token half of the bundled themes, and their
`--mtx-*` hook stylesheets. Portalled
overlays follow it too. Forced-colors mode still wins. A `[DARK]` branch in your own
`createTheme` follows the OS, not the marker (see `02-tokens-and-themes.md` § Dark mode).

### Seeds (`seeds`, themeable)

One seed per color family. Override a seed and the whole family follows (hover, active,
tinted background, on-color) through `color-mix()` at paint time.

A seeds theme works only on `<html>`. The derived tokens resolve once at `:root`, so a seeds theme on `<body>` or a subtree changes the seed but not the derived colors. For a subtree, override `colors` (and `surface`, and so on), not `seeds`.

```tsx
<html lang="en" {...stylex.props(brandSeeds)}>
```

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

The components use the scale: Dialog, AlertDialog, and Drawer backdrops `overlay`; their
popups `modal`; Popover, Menu, Select, Combobox, NavigationMenu, and DatePicker
popups `popover`; Tooltip `tooltip`; the Toast viewport `toast`. `dropdown` and `sticky`
are for your own app elements.

### Charts (`charts`, themeable)

`series1` … `series8` only (the categorical palette). The sequential palette derives
from the `--mtx-chart-sequential` hook, which falls back to `colors.primary`. Chart chrome uses the `colors` tokens: tick labels
`fgMuted`, the axis line `border`, grid lines `borderSubtle`, and the hover crosshair
`borderStrong`.

### Component hooks (`--mtx-*` CSS custom properties)

Bundled material themes style Button, Field (Input/Textarea), Switch, Slider, and
Progress through plain CSS custom properties that components read with `var()`. A
theme can set them in a stylesheet scoped to `[data-theme='<id>']`. The full manifest is
`hooks` in `@matixui/tokens/hooks.stylex`. The ones a "keep my look" migration uses most:

| Hook                                                                                                                                                                                   | What it paints                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `--mtx-btn-soft-bg`, `--mtx-btn-soft-bg-hover`, `--mtx-btn-soft-bg-active`, `--mtx-btn-soft-color`, `--mtx-btn-soft-border`                                                            | the `soft` button (use for "secondary" buttons)                                                                  |
| `--mtx-btn-destructive-bg`, `--mtx-btn-destructive-bg-hover`, `--mtx-btn-destructive-bg-active`, `--mtx-btn-destructive-color`, `--mtx-btn-destructive-border`                         | the `destructive` button (a tint, as in shadcn)                                                                  |
| `--mtx-btn-outline-border`, `--mtx-btn-outline-border-width`, `--mtx-btn-outline-color`                                                                                                | the `outline` button                                                                                             |
| `--mtx-btn-ghost-color`                                                                                                                                                                | the `ghost` button                                                                                               |
| `--mtx-btn-link-color`, `--mtx-btn-link-decoration`                                                                                                                                    | the `link` button                                                                                                |
| `--mtx-btn-shadow`, `--mtx-btn-shadow-hover`, `--mtx-btn-image`                                                                                                                        | button elevation and gradient                                                                                    |
| `--mtx-btn-radius`                                                                                                                                                                     | the corner radius of Button, IconButton, and Toggle, without the `link` variant                                  |
| `--mtx-field-border-color`, `--mtx-field-border-width`, `--mtx-field-ring`, `--mtx-field-shadow`                                                                                       | inputs, textareas, the unchecked Checkbox box and the unselected Radio ring                                      |
| `--mtx-check-border-color`                                                                                                                                                             | the unchecked Checkbox box and Radio ring. Falls back to the field border color                                  |
| `--mtx-toggle-pressed-bg`, `--mtx-toggle-pressed-border-color`                                                                                                                         | the pressed Toggle                                                                                               |
| `--mtx-kbd-separator-color`                                                                                                                                                            | the separator between the keys of a `Kbd.Group`                                                                  |
| `--mtx-field-bg`                                                                                                                                                                       | the fill of Input, Textarea, PromptInput, NumberField, Combobox, and the triggers of Select and the date pickers |
| `--mtx-field-backdrop-filter`                                                                                                                                                          | the blur of the same parts                                                                                       |
| `--mtx-panel-bg`, `--mtx-panel-backdrop-filter`                                                                                                                                        | the fill and the blur of Sidebar and Calendar                                                                    |
| `--mtx-panel-bg-nested`                                                                                                                                                                | the fill of a Calendar or a contained Table inside another surface, such as a Card                               |
| `--mtx-switch-image-checked`, `--mtx-switch-shadow`, `--mtx-switch-shadow-checked`, `--mtx-switch-thumb-bg`                                                                            | switch                                                                                                           |
| `--mtx-slider-track-image`, `--mtx-slider-thumb-shadow`                                                                                                                                | slider                                                                                                           |
| `--mtx-slider-track-bg`, `--mtx-slider-track-size`, `--mtx-slider-thumb-bg`, `--mtx-slider-thumb-border-width`, `--mtx-slider-thumb-width`, `--mtx-slider-thumb-height`                | slider track and thumb geometry and fill                                                                         |
| `--mtx-slider-thumb-bg-active`, `--mtx-slider-thumb-shadow-active`, `--mtx-slider-thumb-width-active`, `--mtx-slider-thumb-height-active`, `--mtx-slider-thumb-backdrop-filter-active` | the slider thumb while the user drags it                                                                         |
| `--mtx-progress-image`                                                                                                                                                                 | the gradient of the Progress track                                                                               |
| `--mtx-progress-bg`                                                                                                                                                                    | the fill of the Progress and TestResults track                                                                   |
| `--mtx-skeleton-bg`                                                                                                                                                                    | the fill of Skeleton                                                                                             |
| `--mtx-tabs-pill-list-image`, `--mtx-tabs-pill-list-shadow`, `--mtx-tabs-pill-list-backdrop`                                                                                           | the `pill` tabs trough                                                                                           |
| `--mtx-tabs-pill-image`, `--mtx-tabs-pill-shadow`, `--mtx-tabs-pill-radius`                                                                                                            | the selected `pill` tab                                                                                          |
| `--mtx-overlay-backdrop-filter`                                                                                                                                                        | Dialog, AlertDialog, Drawer backdrop blur                                                                        |
| `--mtx-primary-text`                                                                                                                                                                   | the primary color as text: selected Select or Combobox option, today in Calendar, PreviewCard link               |
| `--mtx-color-scheme`                                                                                                                                                                   | `light` or `dark`. `appearance.css` sets it with the marker. CodeBlock reads it for its `color-scheme`           |

Set `--mtx-overlay-backdrop-filter` (for example `blur(4px)`) on `:root` to blur the page
behind modal backdrops. The default is `none`. `colors.overlay` sets the backdrop color.

## Themes

- **Swiss** is the default: the base tokens are the Swiss theme. Nothing to install.
- **Modern, Liquid Glass, Skeuomorphic, Claymorphic** need two things on the same element
  or an ancestor: the stylesheet and the StyleX token overrides.

```tsx
import '@matixui/tokens/themes/liquid-glass.css';
import { liquidGlassTokens } from '@matixui/tokens/themes/liquid-glass.theme';
import * as stylex from '@stylexjs/stylex';

<html lang="en" data-theme="liquid-glass" {...stylex.props(...liquidGlassTokens)}>
```

Replace `liquid-glass`/`liquidGlassTokens` with `modern`/`modernTokens`,
`skeuomorphic`/`skeuomorphicTokens`, or `claymorphic`/`claymorphicTokens`. Import the `.theme` module directly, never through a
barrel.

Liquid Glass follows two accessibility settings of the OS. With
`prefers-reduced-transparency: reduce`, surfaces and fields are solid and have no blur. With
`prefers-contrast: more`, they are solid, control borders are visible, the primary color is
darker, and muted text is stronger. The app needs no code for this. An override of
`colors.primary` or `--mtx-glass-tint` in the app also replaces the darker primary.

- **High contrast**: spread `highContrastTokens` from `@matixui/tokens/themes/high-contrast`
  (colors, surfaces and chart series, light-only, 7:1 text) when the user asks for more
  contrast, for example when `prefers-contrast: more` matches. Forced colors needs no theme.
- **Density**: `<MatixProvider density="compact">` (or `"comfortable"`) from
  `@matixui/core`, or spread the token tuples from `@matixui/tokens/themes/density-compact`
  / `density-comfortable` into `stylex.props`.
- **Custom theme**: `stylex.createTheme(seeds | colors | radii | ..., overrides)` in a
  `*.stylex.ts` file, then `<div {...stylex.props(theme)}>`. See
  `02-tokens-and-themes.md`. A theme that overrides `seeds` must go on `<html>`. A subtree theme must override `colors`, not `seeds`.
- **Overlays**: Dialog, Popover, Menu, Select, Tooltip, Drawer, and Toast render in a portal in `<body>`. A theme on a subtree does not reach them. Put app-wide themes on `<html>` (or on `<body>` for a `colors` theme). For a subtree theme, pass `container` to `Dialog.Portal`, `Popover.Portal`, `PreviewCard.Portal`, `Menu.Portal`, `Tooltip.Portal`, or `Drawer.Portal` with a ref to an element inside the themed subtree. `Select` and `Toast` have no `container`: they use the page theme.

## `MatixProvider` (`@matixui/core`)

Optional. Read only by overlay components. Props: `animate?: boolean` (force animations
off), `density?: 'compact' | 'regular' | 'comfortable'`.

## Right-to-left (`@matixui/components/direction-provider`)

Set `dir="rtl"` on `<html>` and wrap the app in `<DirectionProvider direction="rtl">`. The
`dir` attribute mirrors the layout. Base UI reads the direction from the provider only: without
it, arrow keys in Tabs, RadioGroup, Menu, and Accordion move the wrong way, the Slider drags
backward, and popups use LTR sides. Drawer `side` and Toast `position` stay physical. `Code`
renders `dir="ltr"`.

## `useRowSelection` (`@matixui/components/row-selection`)

Row multi-select for `Table` and `DataTable`. A separate entry point, so a table
without selection carries none of the interaction code.

```tsx
import { useRowSelection } from '@matixui/components/row-selection';

const selection = useRowSelection({
  rowIds, // row ids in display order
  mode, // 'none' | 'single' | 'multiple' (default)
  trigger, // 'row' (default) | 'cell'
  value, // controlled; omit for uncontrolled
  defaultValue,
  onValueChange,
});
```

Returns `selected`, `isSelected(id)`, `clear()`, `selectAll()` and the prop getters
`getTableProps()`, `getRowProps(id, props?)`, `getSelectionCellProps(id, props?)`,
`getCheckboxProps(id, props?)` and `getHeaderCheckboxProps(props?)`.

Pass your own handlers to the getter, not after the spread. A later `onKeyDown`
replaces the hook's arrow-key handler with no error:
`<Table.Row {...selection.getRowProps(id, { onKeyDown, onClick })} />`. The getter calls
your handler first; `event.preventDefault()` in it skips the hook for that event (for
example, Enter opens the row instead of toggling it). In `onCheckedChange`,
`details.cancel()` does the same.

`trigger: 'cell'` keeps the pointer gestures in the checkbox column and reads a press
as a toggle; `row` makes the whole row the target and follows Finder, where a plain
click replaces the selection. Both support Shift ranges, drag, and the arrow keys /
Cmd-A / Escape on the row.

Pair it with `Checkbox`: `getCheckboxProps(id)` per row, `getHeaderCheckboxProps()` in
the header (checked when all are selected, `aria-checked="mixed"` when some). With
`DataTable`, mark the checkbox column `meta: { selectionCell: true }` so the gestures
reach the cells it renders.

## `sx()` helper (`@matixui/core`)

`sx(...styles)` returns a className string from StyleX styles. Use it when you must hand
a class name to a third-party element. Prefer `stylex.props(...)` on your own elements.
`sx()` drops the inline value of a dynamic style, so use `stylex.props(...)` or the
`sx` prop for those.

## What matix does not have (v0.1)

Context menu, menubar, toggle group, toolbar, aspect ratio,
standalone Label, stepper, OTP input, checkbox group, meter, chip with delete, carousel, resizable panels, rating, general tree view (`FileTree` covers file paths), timeline, transfer, upload,
image, list, stat, typography components, layout primitives, time picker,
multi-select, tag input, range slider, circular progress, notification badge (count
dot), FAB, speed dial.

For each gap the playbook gives one of three answers: compose from matix parts, keep
the old component in place (log it), or write an app-level component with StyleX and
matix tokens.
