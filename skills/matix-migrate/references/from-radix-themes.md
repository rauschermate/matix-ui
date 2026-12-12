# From Radix Themes

Radix Themes (`@radix-ui/themes`) is a styled layer over Radix Primitives with a
12-step color system and a `<Theme>` wrapper. Its compound APIs are close to matix
(both mirror the primitive anatomy), so most overlay mappings are renames.

## Detect

- `@radix-ui/themes`, `@radix-ui/themes/styles.css`, `@radix-ui/colors`.
- `<Theme accentColor="indigo" grayColor="slate" radius="medium" scaling="100%"
  appearance="dark" panelBackground="solid">`, `<ThemePanel />`.
- Props `color`, `variant`, `size="1"…"4"`, `highContrast`, `radius`.
- Dark mode: `appearance="dark"` or `class="dark"` (`next-themes`).

## Tokens → matix

Radix scales are 12 steps: 1–2 backgrounds, 3–5 component backgrounds, 6–8 borders,
9–10 solid fills, 11–12 text. Resolve real values from `@radix-ui/colors` for the
chosen `accentColor` and `grayColor`, light and dark.

| Radix Themes variable                                                        | matix                                              | Notes                                                                       |
| ---------------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------- |
| `--accent-9`                                                                 | `seeds.primary`                                    |                                                                             |
| `--accent-contrast`                                                          | `colors.onPrimary` (pin)                           |                                                                             |
| `--accent-10`                                                                | `colors.primaryHover` (pin if exact)               |                                                                             |
| `--accent-3` / `--accent-4`                                                  | `--mtx-btn-soft-bg` / `--mtx-btn-soft-bg-hover`    | `soft` variant                                                              |
| `--accent-11`                                                                | `--mtx-btn-soft-color`, `--mtx-btn-link-color`     |                                                                             |
| `--accent-8`                                                                 | `colors.borderFocus`                               | focus rings use `--focus-8`                                                 |
| `--color-background`                                                         | `colors.bgBase`                                    |                                                                             |
| `--color-panel-solid` / `--color-panel-translucent`                          | `surface.bg` (+ `surface.blur` for translucent)    |                                                                             |
| `--gray-2`                                                                   | `colors.bgSubtle`, `surface.bgSubtle`              |                                                                             |
| `--gray-3` / `--gray-4`                                                      | `colors.bgMuted`                                   |                                                                             |
| `--gray-6`                                                                   | `colors.border`, `surface.borderColor`             |                                                                             |
| `--gray-7` / `--gray-8`                                                      | `colors.borderStrong`, `--mtx-field-border-color`  |                                                                             |
| `--gray-11`                                                                  | `colors.fgSubtle` (and `fgMuted`)                  |                                                                             |
| `--gray-12`                                                                  | `colors.fgBase`                                    |                                                                             |
| `--color-overlay`                                                            | `colors.overlay`                                   |                                                                             |
| `--red-9`, `--green-9`, `--amber-9`, `--blue-9`                              | `seeds.destructive/success/warning/info`           |                                                                             |
| `radius="none/small/medium/large/full"` (`--radius-factor` 0/0.75/1/1.5/1.5) | `radii` scale × factor; `medium` ≈ matix default   | `--radius-3` (medium) = 6px → `radii.md`                                    |
| `scaling="90%…110%"`                                                         | density                                            |                                                                             |
| `--space-1..9` (4, 8, 12, 16, 24, 32, 40, 48, 64)                            | `spacing['1','2','3','4','6','8','10','12','16']`  |                                                                             |
| `--font-size-1..9` (12, 14, 16, 18, 20, 24, 28, 35, 60)                      | `fontSize.xs, base, lg, xl, 2xl, 3xl, 4xl, 5xl, —` | Radix default text is size 3 (16px) → `fontSize.base: '16px'` for keep-look |
| `--font-weight-light/regular/medium/bold` (300/400/500/700)                  | `fontWeight`                                       |                                                                             |
| `--line-height-1..9`                                                         | `lineHeight`                                       |                                                                             |
| `--default-font-family`, `--code-font-family`                                | `fontFamily.sans/mono`                             |                                                                             |
| `--shadow-1..6`                                                              | `shadows.xs, sm, md, lg, xl, xl`                   |                                                                             |

Appearance: `<Theme appearance="dark">` or the `.dark` class → `forceDark`;
`appearance="inherit"` → OS-follow (matix default).

## Components → matix

| Radix Themes                                                     | matix                                                                         | Notes                                                                                                                                                |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button variant="solid"` / `"classic"`                           | `Button variant="solid"`                                                      | `color="red"` → `variant="destructive"`; `size 1/2/3/4` → `xs/sm/md/lg`; `highContrast` → theme; `radius` → `sx`; `loading` → `disabled` + `Spinner` |
| `variant="soft"`                                                 | `soft`                                                                        |                                                                                                                                                      |
| `variant="surface"` / `"outline"`                                | `outline`                                                                     |                                                                                                                                                      |
| `variant="ghost"`                                                | `ghost`                                                                       |                                                                                                                                                      |
| `IconButton`                                                     | `IconButton aria-label`                                                       |                                                                                                                                                      |
| `TextField.Root` + `TextField.Slot`                              | `Input prefix/suffix`                                                         | `size` → `sm/md/lg`; `variant="soft"` → default                                                                                                      |
| `TextArea`                                                       | `Textarea`                                                                    |                                                                                                                                                      |
| `Checkbox`, `CheckboxGroup`, `CheckboxCards`                     | `Checkbox` / compose                                                          | label via `Text as="label"` → `label` prop                                                                                                           |
| `RadioGroup.Root/Item`, `RadioCards`                             | `RadioGroup` / `RadioItem`                                                    |                                                                                                                                                      |
| `Switch`                                                         | `Switch`                                                                      |                                                                                                                                                      |
| `Select.Root/Trigger/Content/Item/Group/Label/Separator`         | `Select` + `SelectItem/SelectGroup/SelectSeparator`                           | `Trigger placeholder` → `placeholder`; `onValueChange` same                                                                                          |
| `Slider`                                                         | `Slider`                                                                      | array → number                                                                                                                                       |
| `Dialog.Root/Trigger/Content/Title/Description/Close`            | `Dialog.Root/Trigger/Portal/Backdrop/Popup/Title/Description/Close`           | `Content` → `Portal` + `Backdrop` + `Popup`; `maxWidth` → `sx`                                                                                       |
| `AlertDialog.*` + `Action/Cancel`                                | `AlertDialog.*` + `Actions`                                                   | `Action` → `Close render={<Button />}`; `Cancel` → `Close render={<Button variant="outline" />}`                                                     |
| `DropdownMenu.Root/Trigger/Content/Item/Sub/…`                   | `Menu.Root/Trigger/Portal/Positioner/Popup/Item/SubmenuRoot/SubmenuTrigger/…` | `Content` → `Portal` + `Positioner` + `Popup`; `Label` → `GroupLabel`; `Sub` → `SubmenuRoot`; `shortcut` → `Kbd`                                     |
| `ContextMenu.*`                                                  | none                                                                          | keep the primitive                                                                                                                                   |
| `Popover.Root/Trigger/Content/Close`                             | `Popover.Root/Trigger/Portal/Positioner/Popup/Close`                          |                                                                                                                                                      |
| `Tooltip content`                                                | `Tooltip.Root/Trigger/Portal/Positioner/Popup`                                |                                                                                                                                                      |
| `HoverCard.*`                                                    | `PreviewCard.*`                                                               |                                                                                                                                                      |
| `Callout.Root/Icon/Text`                                         | `AlertBanner`                                                                 | `color` → `variant`                                                                                                                                  |
| `Progress`                                                       | `Progress`                                                                    |                                                                                                                                                      |
| `Spinner`                                                        | `Spinner`                                                                     |                                                                                                                                                      |
| `Skeleton`                                                       | `Skeleton`                                                                    | wrapping children → sized skeleton                                                                                                                   |
| `Tabs.Root/List/Trigger/Content`, `TabNav`                       | `Tabs.Root/List/Tab/Panel`; `TabNav` → `NavigationMenu.Link`s                 |                                                                                                                                                      |
| `Table.Root/Header/Body/Row/ColumnHeaderCell/Cell/RowHeaderCell` | `Table/Head/Body/Row/Header/Cell`                                             | `variant="surface"` → `contained`                                                                                                                    |
| `Badge`                                                          | `Badge`                                                                       | `solid/soft/outline/surface` → `solid/soft/outline/outline`                                                                                          |
| `Avatar fallback`                                                | `Avatar fallback`                                                             | same                                                                                                                                                 |
| `Card`, `Inset`                                                  | `Card` + parts                                                                | `Inset` → `sx` negative margin                                                                                                                       |
| `Separator`                                                      | `Separator`                                                                   |                                                                                                                                                      |
| `Kbd`, `Code`                                                    | `Kbd`, `Code`                                                                 |                                                                                                                                                      |
| `ScrollArea`                                                     | `ScrollArea.*`                                                                |                                                                                                                                                      |
| `SegmentedControl`                                               | `Tabs variant="pill"`                                                         |                                                                                                                                                      |
| `DataList`                                                       | `dl` + `stylex.create`                                                        |                                                                                                                                                      |
| `Box/Flex/Grid/Container/Section`                                | semantic HTML + `stylex.create`                                               | `gap="3"` → `gap: spacing['3']`                                                                                                                      |
| `Text/Heading/Link/Em/Strong/Quote/Blockquote`                   | semantic elements + `sx`                                                      | `size="2"` → `fontSize.base`                                                                                                                         |
| `Toast` (primitive `@radix-ui/react-toast`)                      | `ToastProvider` + `useToast`                                                  |                                                                                                                                                      |
| `ThemePanel`                                                     | none (matix docs Customize page)                                              |                                                                                                                                                      |

## Cascade

`@radix-ui/themes/styles.css` is unlayered (it uses `.radix-themes` class scoping) →
`useCSSLayers: false` while it loads. Keep the `<Theme>` wrapper until Phase 7.

## Clean up (Phase 7)

Remove `@radix-ui/themes`, its stylesheet, `<Theme>`, and `@radix-ui/colors` if only the
theme used them. Radix Primitives packages stay if other code still uses them.
