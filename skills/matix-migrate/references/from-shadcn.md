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

## Tokens → matix

| shadcn variable                                           | matix                                                                                                                         | Notes                                                                                                                |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `--background`                                            | `colors.bgBase`                                                                                                               |                                                                                                                      |
| `--foreground`                                            | `colors.fgBase`                                                                                                               |                                                                                                                      |
| `--card`, `--popover`                                     | `surface.bg`                                                                                                                  | `--card-foreground` → `fgBase`                                                                                       |
| `--primary`                                               | `seeds.primary` (pin `colors.primary` for the exact value)                                                                    |                                                                                                                      |
| `--primary-foreground`                                    | `colors.onPrimary` (pin)                                                                                                      |                                                                                                                      |
| `--secondary`                                             | `--mtx-btn-soft-bg` hook; `colors.bgSubtle`                                                                                   | shadcn secondary is a neutral fill; matix `soft` is a primary tint by default, so pin the hook when keeping the look |
| `--secondary-foreground`                                  | `--mtx-btn-soft-color`; `colors.fgBase`                                                                                       |                                                                                                                      |
| `--muted`                                                 | `colors.bgMuted`                                                                                                              |                                                                                                                      |
| `--muted-foreground`                                      | `colors.fgMuted`                                                                                                              |                                                                                                                      |
| `--accent`                                                | `colors.bgSubtle`                                                                                                             | ghost hover, menu item hover                                                                                         |
| `--accent-foreground`                                     | `colors.fgBase`                                                                                                               |                                                                                                                      |
| `--destructive`                                           | `seeds.destructive`                                                                                                           | v4 has no `--destructive-foreground`; matix derives `onDestructive`                                                  |
| `--border`                                                | `colors.border`, `surface.borderColor`                                                                                        |                                                                                                                      |
| `--input`                                                 | `--mtx-field-border-color`                                                                                                    |                                                                                                                      |
| `--ring`                                                  | `colors.borderFocus`                                                                                                          |                                                                                                                      |
| `--radius` (v3: base; v4: `--radius-sm/md/lg/xl` derived) | `radii.md` = `--radius`; `sm` = `--radius - 4px`; `lg` = `--radius + 2px`; `xl` = `--radius + 6px`; `2xl` = `--radius + 10px` | shadcn default `0.625rem` (10px) → `md: '10px'`; keep matix ratios                                                   |
| `--chart-1` … `--chart-5`                                 | `charts.series1` … `series5`                                                                                                  |                                                                                                                      |
| `--sidebar-*`                                             | app-level styles with tokens                                                                                                  | no matix sidebar                                                                                                     |
| `--font-sans`, `--font-mono`                              | `fontFamily.sans`, `fontFamily.mono`                                                                                          |                                                                                                                      |

HSL triplets need conversion to a color string: `hsl(0 0% 100%)`. OKLCH values can be
used as they are.

## Strategy: adapters in `components/ui/`

1. For each file in `components/ui/`, replace the body with a re-export or a thin
   adapter over matix that keeps the shadcn export names and prop names.
2. App code keeps importing `@/components/ui/button`; nothing else changes on day one.
3. Later (or per screen), rewrite imports to `@matix/components/*` and delete the
   adapter. For a wrapped design-system layer, keep the adapters and narrow their types.

Adapter example (`components/ui/button.tsx`):

```tsx
import { forwardRef, type ComponentProps } from 'react';
import { Button as MatixButton } from '@matix/components/button';
import { IconButton } from '@matix/components/icon-button';

type ShadcnVariant = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
type ShadcnSize = 'default' | 'sm' | 'lg' | 'icon';

const variantMap = {
  default: 'solid',
  destructive: 'destructive',
  outline: 'outline',
  secondary: 'soft',
  ghost: 'ghost',
  link: 'link',
} as const;

const sizeMap = { default: 'md', sm: 'sm', lg: 'lg', icon: 'md' } as const;

type Props = Omit<ComponentProps<typeof MatixButton>, 'variant' | 'size'> & {
  variant?: ShadcnVariant;
  size?: ShadcnSize;
  asChild?: boolean; // accepted for compatibility; use `render` instead
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'default', size = 'default', asChild: _asChild, ...props },
  ref,
) {
  if (size === 'icon') {
    const { 'aria-label': label = 'Button', ...rest } = props;
    return (
      <IconButton
        ref={ref}
        aria-label={label}
        variant={variantMap[variant] === 'destructive' ? 'solid' : (variantMap[variant] as never)}
        {...rest}
      />
    );
  }
  return <MatixButton ref={ref} variant={variantMap[variant]} size={sizeMap[size]} {...props} />;
});

export { buttonVariants } from './button-variants'; // keep only if app code imports it; otherwise delete
```

`asChild` has no matix equivalent: convert `<Button asChild><Link/></Button>` call sites
to `<Button render={<Link href="…" />} nativeButton={false}>`.

Any `className` passed by app code to a shadcn component is Tailwind. matix components
have no `className`. The adapter must not forward it. Grep the call sites, translate
each class string to `sx` (see `from-tailwind.md` for the utility table), and drop the
prop.

## Components → matix

| shadcn (`components/ui/…`)     | matix                                                                                                                        | Notes                                                                                                                                                                                                                                      |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `accordion`                    | `Accordion.Root/Item/Header/Trigger/Panel`                                                                                   | shadcn `value` strings per item → matix **index arrays** (`defaultValue={[0]}`); `type="single" collapsible` same                                                                                                                          |
| `alert`                        | `AlertBanner`                                                                                                                | `variant="default"` → `info`; `destructive` → `error`; `AlertTitle`/`AlertDescription` → `title`/`description` props                                                                                                                       |
| `alert-dialog`                 | `AlertDialog.Root/Trigger/Portal/Backdrop/Popup/Title/Description/Actions/Close`                                             | `AlertDialogContent` → `Popup`; `AlertDialogFooter` → `Actions`; `AlertDialogAction` → `Close render={<Button />}`; `AlertDialogCancel` → `Close render={<Button variant="outline" />}` (with `render`, `Close` drops the corner X styles) |
| `aspect-ratio`                 | none                                                                                                                         | `sx` with `aspectRatio: '16 / 9'` on a `div`                                                                                                                                                                                               |
| `avatar`                       | `Avatar`                                                                                                                     | `AvatarImage src` / `AvatarFallback` → `src` / `fallback` props                                                                                                                                                                            |
| `badge`                        | `Badge`                                                                                                                      | `default` → `solid`; `secondary` → `soft`; `destructive` → `destructive`; `outline` → `outline`                                                                                                                                            |
| `breadcrumb`                   | `Breadcrumb` + `List/Item/Link/Page/Separator/Ellipsis`                                                                      | same part names                                                                                                                                                                                                                            |
| `button`                       | `Button` / `IconButton`                                                                                                      | map above                                                                                                                                                                                                                                  |
| `calendar` (react-day-picker)  | `Calendar` / `DateRangeCalendar`                                                                                             | `mode="single" selected onSelect` → `value onValueChange`; `mode="range"` → `DateRangeCalendar`; multiple selection not supported                                                                                                          |
| `card`                         | `Card` + `Header/Title/Description/Body/Footer`                                                                              | `CardContent` → `Card.Body`; `CardAction` slot → put the button inside `Card.Header` with `sx`                                                                                                                                             |
| `carousel` (embla)             | keep                                                                                                                         | log as a gap                                                                                                                                                                                                                               |
| `chart` (Recharts)             | `@matix/charts`                                                                                                              | rebuild per chart; see `from-other-systems.md` § Charts                                                                                                                                                                                    |
| `checkbox`                     | `Checkbox`                                                                                                                   | `checked`/`onCheckedChange` same; the separate `<Label>` becomes the `label` prop                                                                                                                                                          |
| `collapsible`                  | `Collapsible.Root/Trigger/Panel`                                                                                             | `CollapsibleContent` → `Panel`                                                                                                                                                                                                             |
| `combobox` (Popover + Command) | `Combobox`                                                                                                                   | `options`, `value`, `onValueChange`                                                                                                                                                                                                        |
| `command` (cmdk)               | none                                                                                                                         | keep `cmdk`, or compose `Dialog` + `Combobox` for a simple palette                                                                                                                                                                         |
| `context-menu`                 | none                                                                                                                         | keep the Radix primitive, or use `Menu` with an explicit trigger button                                                                                                                                                                    |
| `data-table` (TanStack)        | `DataTable`                                                                                                                  | pass the same `useReactTable` instance                                                                                                                                                                                                     |
| `date-picker`                  | `DatePicker` / `DateRangePicker`                                                                                             |                                                                                                                                                                                                                                            |
| `dialog`                       | `Dialog.Root/Trigger/Portal/Backdrop/Popup/Title/Description/Close`                                                          | `DialogContent` → `Portal` + `Backdrop` + `Popup`; `DialogHeader`/`DialogFooter` → plain `div` with `sx`; the built-in X → `<Dialog.Close />`; a footer `DialogClose asChild` → `Close render={<Button variant="outline" />}`              |
| `drawer` (vaul)                | `Drawer.Root/…/Popup side="bottom"`                                                                                          | no drag-to-dismiss; snap points not supported                                                                                                                                                                                              |
| `dropdown-menu`                | `Menu.Root/Trigger/Portal/Positioner/Popup/Item/CheckboxItem/RadioGroup/RadioItem/Separator/Group/GroupLabel/SubmenuTrigger` | `DropdownMenuContent` → `Portal` + `Positioner` + `Popup`; `DropdownMenuLabel` → `GroupLabel`; `DropdownMenuSub*` → `SubmenuTrigger` + nested `Menu.Root`; `DropdownMenuShortcut` → `Kbd` in the item                                      |
| `form` (RHF + FormField)       | `Form` + `Field` + `Controller`                                                                                              | `FormItem/FormLabel/FormControl/FormDescription/FormMessage` collapse into `<Field label description error>`                                                                                                                               |
| `hover-card`                   | none                                                                                                                         | `Popover` opened on hover via a small wrapper, or `Tooltip` for text only                                                                                                                                                                  |
| `input`                        | `Input`                                                                                                                      |                                                                                                                                                                                                                                            |
| `input-otp`                    | none                                                                                                                         | keep                                                                                                                                                                                                                                       |
| `label`                        | `Field` `label` or native `<label>` with `sx`                                                                                |                                                                                                                                                                                                                                            |
| `menubar`                      | none                                                                                                                         | compose several `Menu.Root` in a `nav`                                                                                                                                                                                                     |
| `navigation-menu`              | `NavigationMenu.*`                                                                                                           | same part names plus `Portal/Positioner/Popup/Viewport`                                                                                                                                                                                    |
| `pagination`                   | `Pagination.*`                                                                                                               | same part names                                                                                                                                                                                                                            |
| `popover`                      | `Popover.Root/Trigger/Portal/Positioner/Popup`                                                                               | `PopoverContent` → `Portal` + `Positioner` + `Popup`; `align`/`side` move to `Positioner`                                                                                                                                                  |
| `progress`                     | `Progress`                                                                                                                   |                                                                                                                                                                                                                                            |
| `radio-group`                  | `RadioGroup` + `RadioItem`                                                                                                   | `RadioGroupItem` + `Label` → `RadioItem label`                                                                                                                                                                                             |
| `resizable`                    | keep                                                                                                                         |                                                                                                                                                                                                                                            |
| `scroll-area`                  | `ScrollArea.Root/Viewport/Scrollbar/Thumb`                                                                                   | `ScrollBar` → `Scrollbar`                                                                                                                                                                                                                  |
| `select`                       | `Select` (+ `SelectItem/SelectGroup/SelectSeparator`)                                                                        | `SelectTrigger/SelectValue/SelectContent` collapse into `<Select placeholder>`; `SelectLabel` → `SelectGroup label`                                                                                                                        |
| `separator`                    | `Separator`                                                                                                                  |                                                                                                                                                                                                                                            |
| `sheet`                        | `Drawer` with `side`                                                                                                         | `SheetContent side` → `Drawer.Popup side`                                                                                                                                                                                                  |
| `sidebar`                      | none                                                                                                                         | keep the layout; restyle with tokens; use `Drawer` for the mobile variant                                                                                                                                                                  |
| `skeleton`                     | `Skeleton`                                                                                                                   |                                                                                                                                                                                                                                            |
| `slider`                       | `Slider`                                                                                                                     | `value={[50]}` arrays → `value={50}`; range sliders not supported                                                                                                                                                                          |
| `sonner` / `toast`             | `ToastProvider` + `useToast`                                                                                                 | `toast.success('…')` → `toast({ title, variant: 'success' })`; `<Toaster />` → `<ToastProvider>` around the app                                                                                                                            |
| `switch`                       | `Switch`                                                                                                                     |                                                                                                                                                                                                                                            |
| `table`                        | `Table` + `Head/Body/Foot/Row/Header/Cell`                                                                                   | `TableHeader` → `Table.Head`; `TableHead` → `Table.Header`; `TableCaption` → `caption` prop                                                                                                                                                |
| `tabs`                         | `Tabs.Root/List/Tab/Panel`                                                                                                   | `TabsTrigger` → `Tab`; `TabsContent` → `Panel`                                                                                                                                                                                             |
| `textarea`                     | `Textarea`                                                                                                                   |                                                                                                                                                                                                                                            |
| `toggle`                       | `Toggle`                                                                                                                     |                                                                                                                                                                                                                                            |
| `toggle-group`                 | none                                                                                                                         | compose `Toggle`s in a `div role="group"`; exclusive selection in app state                                                                                                                                                                |
| `tooltip`                      | `Tooltip.Root/Trigger/Portal/Positioner/Popup`                                                                               | `TooltipProvider` not needed; `TooltipContent` → `Portal` + `Positioner` + `Popup`                                                                                                                                                         |
| `typography`                   | semantic elements + `sx`                                                                                                     |                                                                                                                                                                                                                                            |

## Class strings → `sx`

Every shadcn call site carries Tailwind classes. Use the utility table in
`from-tailwind.md`. `cn(...)` calls disappear; conditional classes become conditional
`sx` arrays.

## Dark mode

`next-themes` with `attribute="class"`: keep it as the signal and apply `forceDark` /
`forceLight` (see `02-tokens-and-themes.md` § Dark mode) from `resolvedTheme` in the
root client wrapper. Alternatively drop `next-themes` and let matix follow the OS, if
the user agrees.

## Cascade

Tailwind v3 (`@tailwind base`) is unlayered → `useCSSLayers: false`. Tailwind v4
(`@import "tailwindcss"`) is layered → `useCSSLayers: true` works.

## Clean up (Phase 7)

Remove `components/ui/*` adapters once imports point at matix, then `cva`,
`tailwind-merge`, `clsx` (if unused elsewhere), `@radix-ui/*` / `radix-ui`, `vaul`,
`sonner`, `cmdk` (unless kept), `react-day-picker`, `recharts` (after charts move),
`components.json`, and the shadcn variables in `globals.css`. Tailwind itself stays only
if the app still uses it for non-matix layout; the recommended end state is StyleX for
layout too.
