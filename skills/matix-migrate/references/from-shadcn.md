# From shadcn/ui

shadcn/ui is copied source, not a package. The app owns `components/ui/*.tsx` built on
Radix primitives (or the unified `radix-ui` package), Tailwind, `class-variance-authority`
(`cva`), `clsx`, and `tailwind-merge`. That makes this the cleanest migration: replace the
files in `components/ui/` with thin adapters over matix, and every existing import keeps
working.

## Detect

- `components.json` at the root; `components/ui/` or `src/components/ui/`.
- `class-variance-authority`, `tailwind-merge`, `clsx`, `lucide-react`,
  `@radix-ui/react-*` or `radix-ui`, `cmdk`, `vaul`, `sonner`, `react-day-picker`,
  `recharts`, `next-themes`.
- Tokens in `globals.css`: `:root { --background: …; --primary: … }` and `.dark { … }`.
  Tailwind v3 projects store HSL triplets (`0 0% 100%`); Tailwind v4 projects store OKLCH
  (`oklch(1 0 0)`) with `@theme inline` mapping `--color-*` to them.
- Dark mode: `next-themes` with `attribute="class"` → `class="dark"` on `<html>`.
- AI Elements: `components/ai-elements/`, with `ai`, `@ai-sdk/react`, `streamdown`,
  `shiki`, and `use-stick-to-bottom`. See § AI Elements.

## Tokens → matix

| shadcn variable                               | matix                                                      | Notes                                                                                                                |
| --------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `--background`                                | `colors.bgBase`                                            |                                                                                                                      |
| `--foreground`                                | `colors.fgBase`                                            |                                                                                                                      |
| `--card`, `--popover`                         | `surface.bg`                                               | `--card-foreground` → `fgBase`                                                                                       |
| `--primary`                                   | `seeds.primary` (pin `colors.primary` for the exact value) |                                                                                                                      |
| `--primary-foreground`                        | `colors.onPrimary` (pin)                                   |                                                                                                                      |
| `--secondary`                                 | `--mtx-btn-soft-bg` hook; `colors.bgSubtle`                | shadcn secondary is a neutral fill; matix `soft` is a primary tint by default, so pin the hook when keeping the look |
| `--secondary-foreground`                      | `--mtx-btn-soft-color`; `colors.fgBase`                    |                                                                                                                      |
| `--muted`                                     | `colors.bgMuted`                                           |                                                                                                                      |
| `--muted-foreground`                          | `colors.fgMuted`                                           |                                                                                                                      |
| `--accent`                                    | `colors.bgSubtle`                                          | ghost hover, menu item hover                                                                                         |
| `--accent-foreground`                         | `colors.fgBase`                                            |                                                                                                                      |
| `--destructive`                               | `seeds.destructive`                                        | v4 has no `--destructive-foreground`; matix derives `onDestructive`                                                  |
| `--border`                                    | `colors.border`, `surface.borderColor`                     |                                                                                                                      |
| `--input`                                     | `--mtx-field-border-color`                                 |                                                                                                                      |
| `--ring`                                      | `colors.borderFocus`                                       |                                                                                                                      |
| `--radius` and `--radius-sm` … `--radius-4xl` | `radii.sm`, `md`, `lg`, `xl` by role                       | the derivation differs per shadcn style; see § Radius below                                                          |
| `--chart-1` … `--chart-5`                     | see § Chart colors                                         | shadcn charts take color from `ChartConfig`, not from `--chart-N`                                                    |
| `--sidebar-*`                                 | `sx` on `Sidebar.Root` with tokens                         | see § Sidebar                                                                                                        |
| `--font-sans`, `--font-mono`                  | `fontFamily.sans`, `fontFamily.mono`                       |                                                                                                                      |

To keep the look, the simplest theme points each matix token at the shadcn variable:
`bgBase: 'var(--background)'`, `fgBase: 'var(--foreground)'`, and so on. The shadcn
`.dark` block then switches both systems, and you need no second light and dark table.

HSL triplets need conversion to a color string: `hsl(0 0% 100%)`. OKLCH values can be
used as they are. `scripts/contrast.mjs` accepts hex, `rgb()`, `hsl()`, `oklch()`, and
`oklab()`.

### Radius

Do not use one formula. shadcn styles derive the radius steps from `--radius` in
different ways, and their components use different steps. Read the `@theme inline`
block in `globals.css` (Tailwind v4) or `tailwind.config` (v3):

| shadcn style                      | Derivation from `--radius` (r)                                  |
| --------------------------------- | --------------------------------------------------------------- |
| `default`, `new-york` (v3 and v4) | sm = r − 4px, md = r − 2px, lg = r, xl = r + 4px                |
| `radix-nova` (multiplied steps)   | sm = r × 0.6, md = r × 0.8, lg = r, xl = r × 1.4, 2xl = r × 1.8 |

If the block uses another rule, compute the steps from it. The table only shows the two
rules seen so far.

Then map by role. For each row, find the `rounded-*` class on the shadcn file in the
right column, compute its pixel value, and set the matix token to it:

| matix token | matix parts that use it                                  | shadcn class to read                    |
| ----------- | -------------------------------------------------------- | --------------------------------------- |
| `radii.md`  | Button, Input, Textarea, Select trigger, Tooltip, Toggle | `button.tsx`, `input.tsx`               |
| `radii.lg`  | Menu, Select, and Popover popups                         | `DropdownMenuContent`, `PopoverContent` |
| `radii.xl`  | Card, Dialog, and AlertDialog popups                     | `card.tsx`, `DialogContent`             |
| `radii.sm`  | Select items, Button `xs`, Checkbox                      | `DropdownMenuItem`                      |

With the default `--radius: 0.625rem` (10px):

| matix token | `new-york` (Tailwind v4) | `radix-nova`        |
| ----------- | ------------------------ | ------------------- |
| `radii.sm`  | 6px (`rounded-sm`)       | 8px (`rounded-md`)  |
| `radii.md`  | 8px (`rounded-md`)       | 10px (`rounded-lg`) |
| `radii.lg`  | 8px (`rounded-md`)       | 10px (`rounded-lg`) |
| `radii.xl`  | 14px (`rounded-xl`)      | 14px (`rounded-xl`) |

No matix component uses `radii.xs` or `radii['2xl']`. Set them only if app code uses
them, for example `2xl` = r × 1.8 for `radix-nova`. Check the classes in the app's own
`components/ui` files: a project can edit them after `shadcn add`.

### Chart colors

A shadcn chart takes each series color from its `ChartConfig` (`config[key].color`), not
from `--chart-N` directly. The config can point at `var(--chart-2)`, at `var(--primary)`,
or at a literal color. Some theme presets also make `--chart-*` gray. A plain
`--chart-N` → `seriesN` map can therefore change the look.

1. For each chart, read the `ChartConfig` and note the color of each `dataKey`.
2. Give each matix series a `colorIndex` (0–7). Use one slot per distinct color.
3. In the `charts` theme, set slot `series<colorIndex + 1>` to the color from step 1.
   Resolve `var(--x)` to the value of `--x` in each appearance.
4. If two charts give different colors to the same slot, use different slots.
5. If no chart is in the app, skip the `charts` theme. The matix default palette is
   ordered for color-vision safety.

## Strategy: adapters in `components/ui/`

1. For each file in `components/ui/`, replace the body with a re-export or a thin
   adapter over matix that keeps the shadcn export names and prop names.
2. App code keeps importing `@/components/ui/button`; nothing else changes on day one.
3. Later (or per screen), rewrite imports to `@matixui/components/*` and delete the
   adapter. For a wrapped design-system layer, keep the adapters and narrow their types.

Adapter example (`components/ui/button.tsx`):

```tsx
import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Button as MatixButton } from '@matixui/components/button';
import { IconButton } from '@matixui/components/icon-button';

type ShadcnVariant = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
type ShadcnSize = 'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';

const variantMap = {
  default: 'solid',
  destructive: 'destructive',
  outline: 'outline',
  secondary: 'soft',
  ghost: 'ghost',
  link: 'link',
} as const;

const sizeMap = { default: 'md', xs: 'xs', sm: 'sm', lg: 'lg' } as const;
const iconSizeMap = { icon: 'md', 'icon-xs': 'xs', 'icon-sm': 'sm', 'icon-lg': 'lg' } as const;

// Omitting `className` makes TypeScript list every call site that still passes Tailwind.
type Props = Omit<ComponentProps<typeof MatixButton>, 'variant' | 'size' | 'className'> & {
  variant?: ShadcnVariant;
  size?: ShadcnSize;
  asChild?: boolean;
};

// shadcn sizes every icon in a button to 16px with `[&_svg]:size-4`. matix does not, so
// lucide icons would render at 24px. Lucide icons set a `displayName` and have no
// children; other components (an Avatar) do not match. Adjust for another icon set.
function isIcon(child: ReactNode): child is ReactElement<{ size?: unknown }> {
  return (
    isValidElement<{ size?: unknown; children?: unknown }>(child) &&
    typeof child.type !== 'string' &&
    Boolean((child.type as { displayName?: string }).displayName) &&
    child.props.children === undefined &&
    child.props.size === undefined
  );
}

function sizeIcons(children: ReactNode) {
  return Children.map(children, (child) =>
    isIcon(child) ? cloneElement(child, { size: 16 }) : child,
  );
}

export function Button({
  variant = 'default',
  size = 'default',
  asChild = false,
  children,
  render,
  ...props
}: Props) {
  // `asChild` renders the child element as the button: matix does this with `render`.
  const child = asChild && isValidElement(children) ? children : undefined;
  const content = child ? undefined : sizeIcons(children);
  if (size in iconSizeMap) {
    const iconVariant = variantMap[variant];
    return (
      <IconButton
        {...props}
        aria-label={props['aria-label'] as string}
        variant={iconVariant === 'destructive' || iconVariant === 'link' ? 'ghost' : iconVariant}
        size={iconSizeMap[size as keyof typeof iconSizeMap]}
        render={child ?? render}
      >
        {content}
      </IconButton>
    );
  }
  return (
    <MatixButton
      {...props}
      variant={variantMap[variant]}
      size={sizeMap[size as keyof typeof sizeMap]}
      render={child ?? render}
    >
      {content}
    </MatixButton>
  );
}

export { buttonVariants } from './button-variants'; // keep only if app code imports it; otherwise delete
```

With `asChild`, the child element becomes the button, so `<Button asChild><Link href="…" /></Button>`
keeps working. In new code, write `<Button render={<Link href="…" />}>`. The link keeps its
link role, and Button infers `nativeButton={false}`. Radix triggers with `asChild`
(`DialogTrigger asChild`, `AlertDialogAction asChild`) also work with the adapter, because
the matix Button forwards its ref and props.

shadcn v4 marks icons with `data-icon="inline-start"`. matix Button needs no marker: it
tightens the padding on the side that holds an icon. Remove the attribute.

shadcn's `destructive` button is a 10% tint with red text. matix's is a solid fill. To
keep the shadcn look, set the destructive hooks once in `globals.css`:

```css
:root {
  --mtx-btn-destructive-bg: color-mix(in oklab, #dc2626 10%, transparent);
  --mtx-btn-destructive-bg-hover: color-mix(in oklab, #dc2626 16%, transparent);
  --mtx-btn-destructive-color: #b91c1c;
}
```

IconButton requires an accessible name. The adapter passes the call site's `aria-label`
through, and the cast hides a missing one from TypeScript. Grep the icon-size call sites
(`size="icon`): if one names itself with an `sr-only` span, move that text into
`aria-label`.

Other files in `components/ui/` build on the Button too: `sidebar.tsx` has
`ComponentProps<typeof Button>` with `className`, and the dialog, sheet, and sidebar
files render `<Button className=…>`. Grep `components/ui/` for `typeof Button` and
`<Button`, and fix them when you change the Button.

Any `className` passed by app code to a shadcn component is Tailwind. matix components
have no `className`. The adapter must not forward it. Grep the call sites, translate
each class string to `sx` (see `from-tailwind.md` for the utility table), and drop the
prop.

## Components → matix

| shadcn (`components/ui/…`)     | matix                                                                                                                                    | Notes                                                                                                                                                                                                                                                                                                                              |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accordion`                    | `Accordion.Root/Item/Header/Trigger/Panel`                                                                                               | item `value` strings stay as `Accordion.Item value`; `defaultValue` stays an array (`defaultValue={['item-1']}`); `type="multiple"` → `multiple`; `type="single" collapsible` is the default                                                                                                                                       |
| `alert`                        | `AlertBanner`                                                                                                                            | `variant="default"` → `info`; `destructive` → `error`; `AlertTitle`/`AlertDescription` → `title`/`description` props                                                                                                                                                                                                               |
| `alert-dialog`                 | `AlertDialog.Root/Trigger/Portal/Backdrop/Popup/Title/Description/Actions/Close`                                                         | `AlertDialogContent` → `Popup`; `AlertDialogFooter` → `Actions`; `AlertDialogAction` → `Close render={<Button />}`; `AlertDialogCancel` → `Close render={<Button variant="outline" />}` (with `render`, `Close` drops the corner X styles)                                                                                         |
| `aspect-ratio`                 | none                                                                                                                                     | `sx` with `aspectRatio: '16 / 9'` on a `div`                                                                                                                                                                                                                                                                                       |
| `avatar`                       | `Avatar`                                                                                                                                 | `AvatarImage src` / `AvatarFallback` → `src` / `fallback` props                                                                                                                                                                                                                                                                    |
| `badge`                        | `Badge`                                                                                                                                  | `default` → `solid`; `secondary` → `soft`; `destructive` → `destructive`; `outline` → `outline`; status colours → `success` `warning` `info`                                                                                                                                                                                       |
| `breadcrumb`                   | `Breadcrumb` + `List/Item/Link/Page/Separator/Ellipsis`                                                                                  | same part names; `BreadcrumbLink asChild` → `Breadcrumb.Link render={<Link href />}`                                                                                                                                                                                                                                               |
| `button`                       | `Button` / `IconButton`                                                                                                                  | map above                                                                                                                                                                                                                                                                                                                          |
| `button-group`                 | none                                                                                                                                     | `Button`s in a `div role="group"` with a flex style; remove the inner radii with `sx` if the look needs it                                                                                                                                                                                                                         |
| `calendar` (react-day-picker)  | `Calendar` / `DateRangeCalendar`                                                                                                         | `mode="single" selected onSelect` → `value onValueChange`; `mode="range"` → `DateRangeCalendar`; multiple selection not supported                                                                                                                                                                                                  |
| `card`                         | `Card` + `Header/Title/Description/Action/Body/Footer`                                                                                   | `CardContent` → `Card.Body`; `CardAction` → `Card.Action`; pick the title level with `Card.Title as`                                                                                                                                                                                                                               |
| `carousel` (embla)             | keep                                                                                                                                     | log as a gap                                                                                                                                                                                                                                                                                                                       |
| `chart` (Recharts)             | `@matixui/charts`                                                                                                                        | rebuild per chart; see `from-other-systems.md` § Charts; colors: § Chart colors above                                                                                                                                                                                                                                              |
| `checkbox`                     | `Checkbox`                                                                                                                               | `checked`/`onCheckedChange` same; the separate `<Label>` becomes the `label` prop                                                                                                                                                                                                                                                  |
| `collapsible`                  | `Collapsible.Root/Trigger/Panel`                                                                                                         | `CollapsibleContent` → `Panel`                                                                                                                                                                                                                                                                                                     |
| `combobox` (Popover + Command) | `Combobox`                                                                                                                               | `options`, `value`, `onValueChange`                                                                                                                                                                                                                                                                                                |
| `command` (cmdk)               | `Command.Root/Input/List/Group/GroupLabel/Collection/Item/Separator/Empty/Dialog`                                                        | `CommandDialog` → `Command.Dialog`; `CommandInput` → `Command.Input`; `CommandItem onSelect` → `Command.Item onClick`; children-based items → an `items` array on `Command.Root` with `List` and `Collection` render functions (the filter needs the array); `CommandShortcut` → `shortcut` prop; `CommandEmpty` → `Command.Empty` |
| `context-menu`                 | none                                                                                                                                     | keep the Radix primitive, or use `Menu` with an explicit trigger button                                                                                                                                                                                                                                                            |
| `data-table` (TanStack)        | `DataTable`                                                                                                                              | pass a TanStack v9 `useTable` instance; v9 breaks v8 tables, so port them together or keep v8 under the alias `react-table-v8@npm:@tanstack/react-table@8`                                                                                                                                                                         |
| `date-picker`                  | `DatePicker` / `DateRangePicker`                                                                                                         |                                                                                                                                                                                                                                                                                                                                    |
| `dialog`                       | `Dialog.Root/Trigger/Portal/Backdrop/Popup/Title/Description/Close`                                                                      | `DialogContent` → `Portal` + `Backdrop` + `Popup`; `DialogHeader`/`DialogFooter` → plain `div` with `sx`; the built-in X → `<Dialog.Close />`; a footer `DialogClose asChild` → `Close render={<Button variant="outline" />}`                                                                                                      |
| `drawer` (vaul)                | `Drawer.Root/…/Popup side="bottom"`                                                                                                      | no drag-to-dismiss; snap points not supported                                                                                                                                                                                                                                                                                      |
| `dropdown-menu`                | `Menu.Root/Trigger/Portal/Positioner/Popup/Item/CheckboxItem/RadioGroup/RadioItem/Separator/Group/GroupLabel/SubmenuRoot/SubmenuTrigger` | `DropdownMenuContent` → `Portal` + `Positioner` + `Popup`; `DropdownMenuLabel` → `GroupLabel`; `DropdownMenuSub` → `SubmenuRoot`; `DropdownMenuSubTrigger` → `SubmenuTrigger`; `DropdownMenuSubContent` → `Portal` + `Positioner` + `Popup`; `DropdownMenuShortcut` → `Kbd` in the item                                            |
| `empty`                        | none (gap)                                                                                                                               | compose with tokens; see § Empty                                                                                                                                                                                                                                                                                                   |
| `field`                        | `Field`, `Fieldset`, `Form`, `Separator`                                                                                                 | one `<Field label description error>` per control; see § Field family                                                                                                                                                                                                                                                              |
| `form` (RHF + FormField)       | `Form` + `Field` + `Controller`                                                                                                          | `FormItem/FormLabel/FormControl/FormDescription/FormMessage` collapse into `<Field label description error>`                                                                                                                                                                                                                       |
| `hover-card`                   | `PreviewCard.Root/Trigger/Portal/Positioner/Popup`                                                                                       | `HoverCardContent` → `Portal` + `Positioner` + `Popup`; `openDelay`/`closeDelay` → `PreviewCard.Trigger delay`/`closeDelay`; `align`/`side` move to `Positioner`                                                                                                                                                                   |
| `input`                        | `Input`                                                                                                                                  |                                                                                                                                                                                                                                                                                                                                    |
| `input-group`                  | `Input` `prefix` / `suffix`                                                                                                              | `InputGroupAddon` → `prefix` or `suffix` (an icon or a short text); a button addon → `suffix`                                                                                                                                                                                                                                      |
| `input-otp`                    | none                                                                                                                                     | keep                                                                                                                                                                                                                                                                                                                               |
| `item`                         | none                                                                                                                                     | a semantic element (`li`, `a`, `div`) with `stylex.create` and tokens                                                                                                                                                                                                                                                              |
| `kbd`                          | `Kbd`                                                                                                                                    | `KbdGroup` → a `span` around several `Kbd`                                                                                                                                                                                                                                                                                         |
| `label`                        | `Field` `label` or native `<label>` with `sx`                                                                                            |                                                                                                                                                                                                                                                                                                                                    |
| `menubar`                      | none                                                                                                                                     | compose several `Menu.Root` in a `nav`                                                                                                                                                                                                                                                                                             |
| `navigation-menu`              | `NavigationMenu.*`                                                                                                                       | same part names plus `Portal/Positioner/Popup/Viewport`                                                                                                                                                                                                                                                                            |
| `pagination`                   | `Pagination.*`                                                                                                                           | same part names                                                                                                                                                                                                                                                                                                                    |
| `popover`                      | `Popover.Root/Trigger/Portal/Positioner/Popup`                                                                                           | `PopoverContent` → `Portal` + `Positioner` + `Popup`; `align`/`side` move to `Positioner`                                                                                                                                                                                                                                          |
| `progress`                     | `Progress`                                                                                                                               |                                                                                                                                                                                                                                                                                                                                    |
| `radio-group`                  | `RadioGroup` + `RadioItem`                                                                                                               | `RadioGroupItem` + `Label` → `RadioItem label`                                                                                                                                                                                                                                                                                     |
| `resizable`                    | keep                                                                                                                                     |                                                                                                                                                                                                                                                                                                                                    |
| `scroll-area`                  | `ScrollArea.Root/Viewport/Scrollbar/Thumb`                                                                                               | `ScrollBar` → `Scrollbar`                                                                                                                                                                                                                                                                                                          |
| `select`                       | `Select` (+ `SelectItem/SelectGroup/SelectSeparator`)                                                                                    | `SelectTrigger/SelectValue/SelectContent` collapse into `<Select placeholder>`; `SelectLabel` → `SelectGroup label`                                                                                                                                                                                                                |
| `separator`                    | `Separator`                                                                                                                              |                                                                                                                                                                                                                                                                                                                                    |
| `sheet`                        | `Drawer` with `side`                                                                                                                     | `SheetContent side` → `Drawer.Popup side`                                                                                                                                                                                                                                                                                          |
| `sidebar`                      | `Sidebar.Root/Header/Content/Footer/Section/Item/Group`                                                                                  | see § Sidebar; the App Shell block shows a full frame                                                                                                                                                                                                                                                                              |
| `skeleton`                     | `Skeleton`                                                                                                                               |                                                                                                                                                                                                                                                                                                                                    |
| `slider`                       | `Slider`                                                                                                                                 | `value={[50]}` arrays → `value={50}`; range sliders not supported                                                                                                                                                                                                                                                                  |
| `sonner` / `toast`             | `ToastProvider` + `useToast`                                                                                                             | `toast.success('…')` → `toast({ title, variant: 'success' })`; `<Toaster />` → `<ToastProvider>` around the app                                                                                                                                                                                                                    |
| `spinner`                      | `Spinner`                                                                                                                                | `size`: `sm` `md` `lg` `xl`; add `label` for screen readers                                                                                                                                                                                                                                                                        |
| `switch`                       | `Switch`                                                                                                                                 |                                                                                                                                                                                                                                                                                                                                    |
| `table`                        | `Table` + `Head/Body/Foot/Row/Header/Cell`                                                                                               | `TableHeader` → `Table.Head`; `TableHead` → `Table.Header`; `TableCaption` → `caption` prop                                                                                                                                                                                                                                        |
| `tabs`                         | `Tabs.Root/List/Tab/Panel`                                                                                                               | `TabsTrigger` → `Tab`; `TabsContent` → `Panel`; `variant` goes on `Tabs.List` only. Arrow keys select the tab, as in Radix (matix sets `activateOnFocus` to `true`; Base UI's default is `false`).                                                                                                                                 |
| `textarea`                     | `Textarea`                                                                                                                               |                                                                                                                                                                                                                                                                                                                                    |
| `toggle`                       | `Toggle`                                                                                                                                 |                                                                                                                                                                                                                                                                                                                                    |
| `toggle-group`                 | none                                                                                                                                     | compose `Toggle`s in a `div role="group"`; exclusive selection in app state                                                                                                                                                                                                                                                        |
| `tooltip`                      | `Tooltip.Root/Trigger/Portal/Positioner/Popup`                                                                                           | `TooltipProvider` not needed; `TooltipContent` → `Portal` + `Positioner` + `Popup`                                                                                                                                                                                                                                                 |
| `typography`                   | semantic elements + `sx`                                                                                                                 |                                                                                                                                                                                                                                                                                                                                    |

### Field family

Newer shadcn styles ship `components/ui/field.tsx`. matix `Field` renders the label, the
control, the description, and the error in that order, and links them to the control
(`aria-labelledby`, `aria-describedby`). The `htmlFor` / `id` pairs go away.

| shadcn                                             | matix                                                                                                                |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Field` + `FieldLabel` + control                   | `<Field label="…">` around the control                                                                               |
| `FieldDescription`                                 | `Field` `description`                                                                                                |
| `FieldError`                                       | `Field` `error` (also sets the control invalid)                                                                      |
| `FieldTitle`                                       | the text of `Field` `label`                                                                                          |
| `Field orientation="horizontal"` with a `Switch`   | `<Field label>` around the `Switch`, with an `sx` grid that puts the control beside the label (example below)        |
| `Field orientation="horizontal"` with a `Checkbox` | `Checkbox` `label`; no `Field` needed                                                                                |
| `FieldContent` (label and description column)      | remove it; the grid places the label and the description in the first column                                         |
| `FieldGroup`                                       | `Form` when it is the whole form (vertical stack, 16px gap), else a `div` with a flex column style and a `gap` token |
| `FieldSet` + `FieldLegend`                         | `<Fieldset legend>`                                                                                                  |
| `FieldSeparator`                                   | `<Separator spacing="none" />` inside the group                                                                      |

```tsx
const styles = stylex.create({
  // Field renders label, control, description. Two columns put the switch beside the
  // label; the description wraps under the label.
  inline: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    columnGap: spacing['4'],
    rowGap: spacing['0.5'],
    alignItems: 'center',
  },
});

<Field label="Email reports" description="A summary every Monday." sx={styles.inline}>
  <Switch name="email-reports" defaultChecked />
</Field>;
```

### Empty

matix has no empty-state component. Compose one with tokens:

| shadcn                      | matix                                                                             |
| --------------------------- | --------------------------------------------------------------------------------- |
| `Empty`                     | a `div`: flex column, centered, `gap: spacing['2']`, `textAlign: 'center'`        |
| `EmptyHeader`               | remove it, or a `div` that groups the media, the title, and the description       |
| `EmptyMedia variant="icon"` | a `div` with `colors.bgMuted`, `radii.md`, and a fixed size around the icon       |
| `EmptyTitle`                | a heading at the right level (`h2`, `h3`) with `fontSize` and `fontWeight` tokens |
| `EmptyDescription`          | a `p` with `colors.fgMuted` and a `maxWidth`                                      |
| `EmptyContent`              | a `div` with the action `Button`s                                                 |

Set `margin: 0` on the heading and the paragraph: the browser margins stay unless the
app has a reset.

### Sidebar

The shadcn sidebar is a large component: a provider, a collapse to an icon rail, Cmd+B,
a mobile sheet, and a tooltip on each collapsed item. matix has `Sidebar`
(`@matixui/components/sidebar`). It has three widths: `rail` (icons only), `compact`
(icons and labels), and `full` (section labels, nested groups, and counts). A drag
handle on the edge snaps between them. The **App Shell** block
(https://matixui.com/blocks#app-shell) shows a full app frame with it.

| shadcn                                             | matix                                                                                                                        |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `SidebarProvider`, `useSidebar`                    | `width` / `onWidthChange` on `Sidebar.Root`, state in the shell; add a provider only if other files toggle it                |
| `Sidebar collapsible="icon"`                       | `Sidebar.Root`; `defaultWidth="rail"` starts collapsed. `state: 'collapsed'` → `width === 'rail'`                            |
| `Sidebar` (mobile, `Sheet`)                        | `Drawer.Root` + `Drawer.Popup side="left"` with a `Sidebar.Root resizable={false}` inside; hide the desktop root below 768px |
| `SidebarHeader`, `SidebarContent`, `SidebarFooter` | `Sidebar.Header`, `Sidebar.Content` (a `nav`; give it `aria-label`), `Sidebar.Footer`                                        |
| `SidebarGroup` + `SidebarGroupLabel`               | `Sidebar.Section label="…"`; it collapses with a caret. `collapsible={false}` for a plain heading                            |
| `SidebarMenu`, `SidebarMenuItem`                   | drop them; put `Sidebar.Item` straight in the section                                                                        |
| `SidebarMenuButton isActive` + `asChild` + `Link`  | `Sidebar.Item render={<Link href="…" />} icon={<Icon size={16} />} aria-current="page"`                                      |
| `SidebarMenuBadge`                                 | `count` on `Sidebar.Item`                                                                                                    |
| `SidebarMenuSub`, `SidebarMenuSubButton`           | `Sidebar.Group` with `Sidebar.Item` children                                                                                 |
| `SidebarMenuButton tooltip="…"`                    | `Tooltip.Root disabled={width !== 'rail'}` with `Tooltip.Trigger render={<Sidebar.Item … />}`                                |
| `SidebarFooter` user menu                          | `Menu.Trigger render={<Sidebar.Item icon={<Avatar … />} />}` with the name and email as children                             |
| `SidebarTrigger`                                   | `IconButton` with `aria-expanded` and `aria-controls` that sets `width`; `Drawer.Trigger render={<IconButton />}` on mobile  |
| `SidebarRail`                                      | built in: the handle on the edge. A click toggles the rail, as in shadcn                                                     |
| `SidebarInset`                                     | a flex column beside the root: a sticky top bar and `<main>`                                                                 |
| `SidebarSeparator`                                 | `Separator`                                                                                                                  |
| `--sidebar-*` variables                            | the matching `colors` tokens through `sx` on `Sidebar.Root`, or a scoped `createTheme`                                       |

Cmd+B (Ctrl+B on Windows and Linux) toggles the rail in shadcn. `Sidebar` does not
listen for keys on the page. The App Shell block listens for `keydown` on `window`,
sets `width`, and skips rich-text editors, where Cmd+B means bold. The toggle button
sets `aria-keyshortcuts` so screen readers announce the shortcut.

## AI Elements

AI Elements is a shadcn registry for AI chat UIs. Its CLI copies each component into
`components/ai-elements/<name>.tsx`, on top of `components/ui/*`. Use the adapter
strategy above: keep the AI Elements export names, and point them at matix parts. Each
matix part is also a flat named export (`ChatContent`, `MessageContent`), so most
adapter lines are one re-export.

Four differences apply to every component:

- matix takes plain props. No component reads `UIMessage`, `ToolUIPart`, or
  `LanguageModelUsage`. You map `message.parts` yourself (table below).
- matix has no Markdown renderer. `MessageResponse` and `ReasoningContent` use
  Streamdown. Render the Markdown yourself into `Message.Content`. `Message.Content`
  styles plain HTML (headings, lists, links, code, quotes, tables). An element with a
  `class` keeps its own look, so Streamdown's Tailwind classes win over the matix styles.
- matix has no syntax highlighter. Map each fenced code block to `CodeBlock`: the code
  string goes into `CodeBlock.Content`. To keep Shiki colors, pass one `CodeBlock.Line`
  per line with the highlighted spans as children. For a streamed reply, copy the
  client recipe from the AI chat guide (https://matixui.com/guides/ai-chat.md, § Syntax
  colors). It loads
  Shiki on the first code block and asks for `defaultColor: 'light-dark()'`.
  `CodeBlock.Root` sets the `color-scheme` that picks the light or the dark color, so
  you need no dark CSS rule.
- `Chat` follows the stream with a `ResizeObserver`. Remove `use-stick-to-bottom`.

| `message.parts[i]`            | matix                                                                                                                                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `text`                        | `Message.Content` with your rendered Markdown                                                                                                        |
| `reasoning`                   | `Reasoning.Root streaming` + `Reasoning.Content`; `streaming` is true while `status` is `streaming` and the part is the last one                     |
| `tool-<name>`, `dynamic-tool` | `Tool.Root state={part.state}`, `Tool.Header name="<name>"` (`part.toolName` for a dynamic tool), `Tool.Input input`, `Tool.Output output errorText` |
| `source-url`                  | `Sources.Source href={part.url} title={part.title}` inside `Sources.Root` / `Sources.Content`; `Sources.Trigger count` is the number of sources      |

Status values:

- `useChat().status` → `PromptInput.Root status`. The four values are the same:
  `ready`, `submitted`, `streaming`, `error`. AI Elements sets `status` on
  `PromptInputSubmit`; matix sets it on the Root. `stop` → `PromptInput.Submit onStop`.
- `Tool.Root state` accepts `input-streaming`, `input-available`, `approval-requested`,
  `output-available`, `output-error`, `output-denied`. The AI SDK also has
  `approval-responded`: map it to `input-available`.
- `Confirmation.Root state` accepts `approval-requested`, `approved`, `denied`. For
  `approval-requested`, pass it as is. After that, `part.approval.approved` gives
  `approved` or `denied`. AI Elements renders nothing without `part.approval`; in matix,
  that check is yours.

| AI Elements (`components/ai-elements/…`) | matix                                                                                                                         | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conversation`, `chat`                   | `Chat.Root/Viewport/Content/Item/EmptyState/ScrollButton`                                                                     | `Conversation` → `Chat.Root` + `Chat.Viewport`; `ConversationContent` → `Chat.Content` (`streaming`); wrap each turn in `Chat.Item`; `ConversationEmptyState` → `Chat.EmptyState` (same `title`, `description`, `icon`); `ConversationScrollButton` → `Chat.ScrollButton`, a sibling of `Viewport`; `ConversationDownload` → a `Button` and your own export                                                                                                                                                |
| `message` (older `response`, `actions`)  | `Message.Root/Avatar/Content/Footer/Actions/Action/CopyButton`                                                                | `from`: `user`, `assistant` (no `system` style); `MessageResponse` → your Markdown in `Message.Content`; `MessageToolbar` → `Message.Footer`; `MessageAction tooltip label` → `Message.Action label` (name and tooltip); copy → `Message.CopyButton`; `MessageBranch*` → none: keep the branch index in app state                                                                                                                                                                                          |
| `prompt-input`                           | `PromptInput.Root/Textarea/Attachments/Attachment/Toolbar/Tools/AttachButton/Submit`                                          | `onSubmit({ text, files })` → `onSubmit({ text })`: the app owns the files, collects them with `onFiles(files)`, and renders one `Attachment` (`name`, `preview`, `onRemove`) each; `PromptInputBody` → remove; `PromptInputFooter` → `Toolbar`; `PromptInputButton` → `IconButton variant="ghost"` in `Tools`; `PromptInputActionAddAttachments` → `AttachButton`; `PromptInputSelect*` → `Select`, or the model selector recipe below; `PromptInputProvider` and `usePromptInputAttachments` → app state |
| `suggestion`                             | `Suggestion.Root/Item`                                                                                                        | `Suggestions` → `Suggestion.Root`; `Suggestion suggestion onClick` → `Suggestion.Item` with the text as children, and one `onSelect(text)` on the Root                                                                                                                                                                                                                                                                                                                                                     |
| `reasoning`                              | `Reasoning.Root/Trigger/Content`                                                                                              | `isStreaming` → `streaming`; `duration` is in seconds in AI Elements and in milliseconds in matix (multiply by 1000); `getThinkingMessage` → `labels` (`thinking`, `thought`, `thoughtFor(ms)`) or children; `ReasoningContent` shows the text with its line breaks, not Markdown                                                                                                                                                                                                                          |
| `sources`                                | `Sources.Root/Trigger/Content/Source`                                                                                         | `Source` → `Sources.Source` (`href`, `title`); the rest keeps its name                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `chain-of-thought`                       | `ChainOfThought.Root/Header/Content/Step/SearchResults/SearchResult`                                                          | same parts; `status`: `active` → `running`, `complete` → `done`; `icon` takes an element (`<Search size="1em" />`), not a component; `ChainOfThoughtSearchResult` → `SearchResult href`; `ChainOfThoughtImage` → a `figure` in the `Step` children                                                                                                                                                                                                                                                         |
| `inline-citation`                        | `InlineCitation.Root/Text/Trigger/Card/Source/Quote`                                                                          | the open state moves from `InlineCitationCard` to `InlineCitation.Root`; `InlineCitationCardTrigger sources` → `Trigger sources`; `InlineCitationCardBody` → `Card`; `InlineCitationCarousel*` → remove: `Card` lists every source and scrolls; `InlineCitationSource url description` → `Source href` with the description as children                                                                                                                                                                    |
| `context`                                | `Context.Root/Trigger/Content/Header/Body/Usage/Footer`                                                                       | `usage` and `modelId` → none: pass `usedTokens` and `maxTokens`, and compute the cost yourself (no tokenlens); `ContextContentHeader/Body/Footer` → `Header/Body/Footer`; `ContextInputUsage`, `ContextOutputUsage`, `ContextReasoningUsage`, `ContextCacheUsage` → one `Context.Usage label tokens cost` each                                                                                                                                                                                             |
| `tool`                                   | `Tool.Root/Header/Content/Input/Output`                                                                                       | `state` moves from `ToolHeader` to `Tool.Root`; `ToolHeader type="tool-search"` → `Tool.Header name="search"`; `ToolOutput output errorText` keeps its props                                                                                                                                                                                                                                                                                                                                               |
| `confirmation`                           | `Confirmation.Root/Title/Request/Accepted/Rejected/Actions/Action`                                                            | `approval` + tool `state` → one `state` (above); `Root` is a `fieldset` and `Title` its `legend`; `Action` is `outline` `sm`: set `variant="solid"` on the approve action                                                                                                                                                                                                                                                                                                                                  |
| `task`                                   | `Task.Root/Trigger/Content/Item/ItemFile`                                                                                     | same parts; AI Elements opens a task by default, matix only while `status="running"`: pass `defaultOpen` to keep the old behavior; `TaskItem` takes `status`                                                                                                                                                                                                                                                                                                                                               |
| `plan`                                   | `Plan.Root/Header/Title/Description/Trigger/Content/Step/Footer/Action`                                                       | `isStreaming` → `streaming`; `PlanAction` is a header slot in AI Elements, but `Plan.Action` is a `sm` Button: put a header control in `Plan.Header`; each step → `Plan.Step` (`status`, `label`, `description`)                                                                                                                                                                                                                                                                                           |
| `queue`                                  | `Queue.Root/Section/SectionTrigger/SectionContent/List/Item/ItemIndicator/ItemContent/ItemDescription/ItemActions/ItemAction` | `QueueSectionLabel label count icon` → `SectionTrigger count icon` with the label as children; `completed` on `ItemIndicator`/`ItemContent`/`ItemDescription` → `Queue.Item status="done"`; `QueueItemAttachment`, `QueueItemImage`, `QueueItemFile` → `Task.ItemFile` or an `img` in `ItemContent`                                                                                                                                                                                                        |
| `agent`, `subagent`                      | `Subagent.Root/Header/Content/Instructions/Tools/Tool/Output`                                                                 | `Agent` → `Subagent.Root status` (required); `AgentHeader name model` keeps its props; `AgentTool tool` → `Subagent.Tool name` (a string, not an AI SDK `Tool`); `AgentOutput schema` → `Subagent.Output output`                                                                                                                                                                                                                                                                                           |
| `checkpoint`                             | `Checkpoint.Root/Icon/Trigger/Label`                                                                                          | same parts; `CheckpointIcon` takes a custom icon as children, not Lucide props; `tooltip` stays                                                                                                                                                                                                                                                                                                                                                                                                            |
| `terminal`                               | `Terminal.Root/Header/Title/Status/Actions/CopyButton/Content`                                                                | `isStreaming` → `streaming`; AI Elements shows ANSI colors, matix removes the codes; `onClear` and `TerminalClearButton` → an `IconButton` in `Terminal.Actions` that clears your output; `Actions` is a sibling of `Header`                                                                                                                                                                                                                                                                               |
| `stack-trace`                            | `StackTrace.Root/Header/Error/ErrorType/ErrorMessage/CopyButton/Content/Frames`                                               | `StackTraceActions` and `StackTraceExpandButton` → remove: `CopyButton` is a sibling of `Header`, and `Header` toggles the panel; `showInternalFrames={false}` → `collapseInternal` (default on: runs of internal frames collapse into one row)                                                                                                                                                                                                                                                            |
| `test-results`                           | `TestResults.Root/Header/Summary/Duration/Progress/Content/Suite/SuiteName/SuiteContent/Test/Error`                           | `TestSuite*` → `TestResults.Suite*`; `Test` → `TestResults.Test` (`name`, `status`, `duration`); `TestName`, `TestStatus`, `TestDuration` → remove, the `Test` props render them; `TestError` + `TestErrorMessage` + `TestErrorStack` → `TestResults.Error message stack`; `TestSuiteStats` → none                                                                                                                                                                                                         |
| `file-tree`                              | `FileTree.Root/Folder/File/Icon/Name/Actions`                                                                                 | same props; `expanded` takes a list or a `Set`, and `onExpandedChange` returns a list; `FileTreeFile icon` → a `FileTree.Icon` child                                                                                                                                                                                                                                                                                                                                                                       |
| `code-block`                             | `CodeBlock.Root/Header/Title/Actions/CopyButton/Content/Line`                                                                 | `code` → `CodeBlock.Content` children; `showLineNumbers` → `lineNumbers`; `language` → no highlighting, show it in `Title`; `CodeBlockFilename` → `Title`; `CodeBlockLanguageSelector*` → `Select` in `Actions`; `CopyButton` copies the content, or `value`                                                                                                                                                                                                                                               |
| `shimmer`                                | `Shimmer`                                                                                                                     | `duration` is in seconds in AI Elements (2) and in milliseconds in matix (2000); `spread` → none; `as` is `span` (default), `p`, or `div`                                                                                                                                                                                                                                                                                                                                                                  |
| `trace`                                  | `Trace.Root/Line/Icon/Title/Description/Body/Collapsible/Trigger/Content`                                                     | the row primitive under `Task`, `Tool`, and `Reasoning`; use it for a custom step list                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `model-selector`                         | none                                                                                                                          | recipe below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

The model selector in AI Elements is a `Dialog` with a `cmdk` list. For a long list
with search, use `Command` in a `Popover` (see the Command docs, "Picker in a
popover"). For a short list, put a `Menu` in `PromptInput.Tools`:

```tsx
<PromptInput.Tools>
  <Menu.Root>
    <Menu.Trigger render={<Button variant="ghost" size="sm" />}>{modelName}</Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner>
        <Menu.Popup>
          <Menu.RadioGroup value={model} onValueChange={setModel}>
            {models.map((m) => (
              <Menu.RadioItem key={m.id} value={m.id}>
                <Menu.RadioItemIndicator />
                {m.name}
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
</PromptInput.Tools>
```

## Class strings → `sx`

Every shadcn call site carries Tailwind classes. Use the utility table in
`from-tailwind.md`. `cn(...)` calls disappear; conditional classes become conditional
`sx` arrays.

## Dark mode

`next-themes` with `attribute="class"`: keep it as the signal and import
`@matixui/tokens/appearance.css` (see `02-tokens-and-themes.md` § Dark mode). The `dark` /
`light` class that next-themes sets on `<html>` then drives every matix token, with no
flash and no client wrapper. shadcn's own `.dark { --background: … }` variables keep
working for the parts that are not migrated yet. Alternatively drop `next-themes` and let
matix follow the OS, if the user agrees.

## Cascade

Keep `useCSSLayers: false` for Tailwind v3 and v4. The matix CSS is unlayered and beats
the Tailwind layers. See `03-coexistence.md` § 1.

## Clean up (Phase 7)

Remove `components/ui/*` adapters once imports point at matix, then `cva`,
`tailwind-merge`, `clsx` (if unused elsewhere), `@radix-ui/*` / `radix-ui`, `vaul`,
`sonner`, `cmdk` (unless kept), `react-day-picker`, `recharts` (after charts move),
`components.json`, and the shadcn variables in `globals.css`. After the AI Elements
move, remove `components/ai-elements/*`, `streamdown` (unless it renders your Markdown),
`shiki` (unless it highlights your code), `use-stick-to-bottom`, `tokenlens`, and
`ansi-to-react`. Keep `ai` and `@ai-sdk/*`: `useChat` stays. Tailwind itself stays only
if the app still uses it for non-matix layout; the recommended end state is StyleX for
layout too.
