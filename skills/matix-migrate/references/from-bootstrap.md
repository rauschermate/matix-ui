# From Bootstrap (react-bootstrap, reactstrap)

Covers Bootstrap 5 with `react-bootstrap` or `reactstrap`, and Bootstrap 4 (`data-bs-*`
becomes `data-*`). Bootstrap is a global, unlayered stylesheet with element selectors,
so the cascade rules in `03-coexistence.md` matter more than usual.

## Detect

- `bootstrap`, `react-bootstrap`, `reactstrap`, `@popperjs/core`,
  `bootstrap-icons`, `react-bootstrap-icons`, `sass`.
- `import 'bootstrap/dist/css/bootstrap.min.css'` or `@import "bootstrap"` /
  `@import "~bootstrap/scss/bootstrap"` in SCSS with `$primary:` overrides.
- Utility classes (`d-flex`, `mt-3`, `text-muted`, `btn btn-primary`), `Container/Row/Col`.
- Dark mode: `data-bs-theme="dark"` on `<html>` (5.3+).

## Tokens → matix

Resolve the values from the SCSS overrides and the Bootstrap defaults (or read
`getComputedStyle(document.documentElement)` for the `--bs-*` variables).

| Bootstrap variable                                                              | matix                                                                                     | Notes                                                                |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `$primary` / `--bs-primary` (#0d6efd)                                           | `seeds.primary`                                                                           |                                                                      |
| `$secondary` (#6c757d)                                                          | `--mtx-btn-soft-bg` or `outline` styling                                                  | secondary buttons → `soft`; log the choice                           |
| `$success` (#198754)                                                            | `seeds.success`                                                                           |                                                                      |
| `$danger` (#dc3545)                                                             | `seeds.destructive`                                                                       |                                                                      |
| `$warning` (#ffc107)                                                            | `seeds.warning`                                                                           | Bootstrap warning is yellow on dark text; matix derives the on-color |
| `$info` (#0dcaf0)                                                               | `seeds.info`                                                                              |                                                                      |
| `$light` / `$dark`                                                              | `colors.bgSubtle` / `colors.bgInverse`                                                    |                                                                      |
| `$body-bg` / `--bs-body-bg`                                                     | `colors.bgBase`, `surface.bg`                                                             |                                                                      |
| `$body-color` / `--bs-body-color` (#212529)                                     | `colors.fgBase`                                                                           |                                                                      |
| `$secondary-color` / `.text-muted` (#6c757d)                                    | `colors.fgMuted`                                                                          |                                                                      |
| `$border-color` (#dee2e6)                                                       | `colors.border`, `surface.borderColor`, `--mtx-field-border-color`                        |                                                                      |
| `$focus-ring-color`                                                             | `colors.borderFocus`                                                                      |                                                                      |
| `$modal-backdrop-bg` / opacity 0.5                                              | `colors.overlay`                                                                          |                                                                      |
| `$border-radius` (.375rem = 6px)                                                | `radii.md`                                                                                | identical                                                            |
| `$border-radius-sm` (.25rem)                                                    | `radii.sm`                                                                                |                                                                      |
| `$border-radius-lg` (.5rem)                                                     | `radii.lg`                                                                                |                                                                      |
| `$border-radius-xl` (1rem), `-xxl` (2rem)                                       | `radii['2xl']`                                                                            |                                                                      |
| `$font-family-sans-serif`                                                       | `fontFamily.sans`                                                                         |                                                                      |
| `$font-size-base` (1rem = 16px)                                                 | `fontSize.base: '16px'` for keep-look; `.small` (.875em) → `fontSize.base` (14) otherwise |                                                                      |
| `$h1-font-size`…`$h6` (2.5rem…1rem)                                             | `fontSize['5xl'…'lg']`                                                                    |                                                                      |
| `$box-shadow-sm/-/lg`                                                           | `shadows.sm/md/lg`                                                                        |                                                                      |
| `$spacer` (1rem) and `.m-1…5` (.25/.5/1/1.5/3rem)                               | `spacing['1','2','4','6','12']`                                                           |                                                                      |
| `$zindex-*` (dropdown 1000, modal 1055, popover 1070, tooltip 1080, toast 1090) | not themeable                                                                             | see `03-coexistence.md` § 4                                          |
| `$btn-padding-y/x`, `$input-height` (38px)                                      | Button/Input `md` (~36px)                                                                 | close enough; `lg` (48px) → `lg` (40px)                              |

Dark mode: `data-bs-theme="dark"` → keep the attribute as the signal, apply `forceDark`.

## Components → matix

| react-bootstrap                                                     | matix                                                                 | Notes                                                                                                                                            |
| ------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button variant="primary"`                                          | `Button variant="solid"`                                              | `size sm/lg` → `sm/lg`; `active` → `aria-pressed` on `Toggle`; `href` → `render={<a />} nativeButton={false}`                                    |
| `variant="secondary"`                                               | `soft`                                                                |                                                                                                                                                  |
| `variant="danger"`                                                  | `destructive`                                                         |                                                                                                                                                  |
| `variant="success" / "warning" / "info" / "light" / "dark"`         | `solid` + `sx` with the token, or theme                               | log                                                                                                                                              |
| `variant="link"`                                                    | `link`                                                                |                                                                                                                                                  |
| `variant="outline-*"`                                               | `outline`                                                             |                                                                                                                                                  |
| `ButtonGroup`, `ToggleButtonGroup`                                  | compose; `Toggle`                                                     |                                                                                                                                                  |
| `CloseButton`                                                       | `IconButton aria-label="Close"`                                       |                                                                                                                                                  |
| `Form.Control` (`type="text"`)                                      | `Input`                                                               | `size` → same; `isInvalid` → `Field error`; `plaintext` → text                                                                                   |
| `Form.Control as="textarea"`                                        | `Textarea`                                                            |                                                                                                                                                  |
| `Form.Control type="number"`                                        | `NumberField`                                                         |                                                                                                                                                  |
| `Form.Select`                                                       | `Select options`                                                      | `<option>` children → `options`                                                                                                                  |
| `Form.Check` (`type="checkbox"`)                                    | `Checkbox label`                                                      |                                                                                                                                                  |
| `Form.Check type="radio"` group                                     | `RadioGroup options`                                                  |                                                                                                                                                  |
| `Form.Check type="switch"`                                          | `Switch label`                                                        |                                                                                                                                                  |
| `Form.Range`                                                        | `Slider`                                                              |                                                                                                                                                  |
| `Form.Group` + `Form.Label` + `Form.Text` + `Form.Control.Feedback` | `Field label description error`                                       |                                                                                                                                                  |
| `FloatingLabel`                                                     | `Field label`                                                         | floating look not supported                                                                                                                      |
| `InputGroup` + `InputGroup.Text`                                    | `Input prefix/suffix`                                                 |                                                                                                                                                  |
| `Modal` + `Modal.Header/Title/Body/Footer` (`show`, `onHide`)       | `Dialog.Root/Portal/Backdrop/Popup/Title/Close`                       | `show` → `open`; `onHide` → `onOpenChange(false)`; `size` → `sx`; `centered` default; `closeButton` → `Close`                                    |
| `Offcanvas` + `Offcanvas.Header/Title/Body` (`placement`)           | `Drawer.*`                                                            | `start/end/top/bottom` → `left/right/top/bottom`                                                                                                 |
| `Dropdown` + `Dropdown.Toggle/Menu/Item/Divider/Header`             | `Menu.Root/Trigger/Portal/Positioner/Popup/Item/Separator/GroupLabel` | `Dropdown.Toggle` → `Menu.Trigger render={<Button variant="outline" />}`; `DropdownButton` same                                                  |
| `OverlayTrigger` + `Tooltip`                                        | `Tooltip.Root/Trigger/Portal/Positioner/Popup`                        | `placement` → `Positioner side`                                                                                                                  |
| `OverlayTrigger` + `Popover` + `Popover.Header/Body`                | `Popover.Root/Trigger/Portal/Positioner/Popup/Title`                  |                                                                                                                                                  |
| `Toast` + `ToastContainer`                                          | `ToastProvider` + `useToast`                                          | `position` → `ToastProvider position`; `bg` → `variant`; `delay` → `duration`                                                                    |
| `Alert variant`                                                     | `AlertBanner variant`                                                 | `primary/secondary/info` → `info`; `success`; `warning`; `danger` → `error`; `Alert.Heading` → `title`; `dismissible` → close button in children |
| `ProgressBar now`                                                   | `Progress value`                                                      | `striped/animated` not supported                                                                                                                 |
| `Spinner`                                                           | `Spinner`                                                             | `animation="grow"` → default spinner                                                                                                             |
| `Placeholder`                                                       | `Skeleton`                                                            |                                                                                                                                                  |
| `Tabs` + `Tab` (`eventKey`)                                         | `Tabs.Root/List/Tab/Panel`                                            | `activeKey/onSelect` → `value/onValueChange`; `title` → `Tab` children                                                                           |
| `Nav` + `Nav.Item/Link` (`variant="tabs"/"pills"`)                  | `Tabs variant="line"/"pill"` or `NavigationMenu`                      |                                                                                                                                                  |
| `Accordion` + `Accordion.Item/Header/Body` (`eventKey`)             | `Accordion.Root/Item/Header/Trigger/Panel`                            | `eventKey` strings → indices; `alwaysOpen` → `type="multiple"`                                                                                   |
| `Collapse in`                                                       | `Collapsible open`                                                    |                                                                                                                                                  |
| `Table` (`striped`, `bordered`, `hover`, `responsive`)              | `Table` + parts                                                       | `<thead>/<tbody>/<tr>/<th>/<td>` → `Head/Body/Row/Header/Cell`; `responsive` → `ScrollArea` or overflow `sx`                                     |
| `Badge bg`                                                          | `Badge`                                                               | `bg="danger"` → `destructive`; `success`; `info`; `pill` default look                                                                            |
| `Card` + `Card.Header/Body/Title/Subtitle/Text/Footer/Img`          | `Card/Header/Title/Description/Body/Footer`                           | `Card.Img` → `<img>` with `sx`                                                                                                                   |
| `Breadcrumb` + `Breadcrumb.Item` (`active`)                         | `Breadcrumb.List/Item/Link/Page`                                      |                                                                                                                                                  |
| `Pagination` + `Pagination.Item/First/Prev/Next/Last/Ellipsis`      | `Pagination.List/Item/Link/Previous/Next/Ellipsis`                    | `First/Last` → `Link`s                                                                                                                           |
| `Navbar` + `Navbar.Brand/Toggle/Collapse` + `Nav`                   | `header` + `NavigationMenu` + `Drawer` for the collapsed menu         |                                                                                                                                                  |
| `Container/Row/Col`                                                 | semantic HTML + `stylex.create` grid                                  | `Col md={6}` → `gridColumn: 'span 6'` inside a 12-column grid with a media query                                                                 |
| `Stack` (`direction`, `gap`)                                        | `stylex.create` flex                                                  |                                                                                                                                                  |
| `ListGroup`                                                         | `ul/li` + `sx`; interactive → `Menu` or `Button variant="ghost"`      |                                                                                                                                                  |
| `Image`, `Figure`, `Carousel`, `Ratio`                              | `<img>`; keep carousel; `aspectRatio` in `sx`                         |                                                                                                                                                  |
| `Popover` used as a confirm                                         | `AlertDialog`                                                         |                                                                                                                                                  |
| `bootstrap-icons`                                                   | keep or lucide-react                                                  |                                                                                                                                                  |

reactstrap uses the same component names with a flat API (`ModalHeader`, `ModalBody`,
`DropdownToggle`, `UncontrolledDropdown`, `isOpen`, `toggle`). Map the same way;
`isOpen/toggle` → `open/onOpenChange`.

## Utility classes → StyleX

Bootstrap utilities follow the Tailwind pattern with different names. Use the table in
`from-tailwind.md` with these renames: `d-flex` → `display: flex`; `align-items-center`;
`justify-content-between`; `gap-2` (0.5rem) → `spacing['2']`; `mt-3` (1rem) →
`spacing['4']`; `p-4` (1.5rem) → `spacing['6']`; `text-muted` → `colors.fgMuted`;
`fw-bold` → `fontWeight.bold`; `fs-5` (1.25rem) → `fontSize['2xl']`; `rounded` →
`radii.md`; `shadow-sm` → `shadows.sm`; `w-100` → `width: '100%'`; `d-none d-md-block`
→ media query; `border` → `borderWidth/Style/Color`.

## Cascade

Bootstrap's stylesheet is unlayered and styles `button`, `input`, `a`, `table`, `h1`…
directly (Reboot). Set `useCSSLayers: false` and import the StyleX output after
Bootstrap. Check every migrated component against Reboot: `button` gets
`font: inherit` and `text-transform: none` from Reboot, which is compatible;
`a { color: var(--bs-link-color) }` affects link-rendered matix buttons — `sx` the color
if it leaks.

## Clean up (Phase 7)

Remove `bootstrap`, `react-bootstrap` / `reactstrap`, `@popperjs/core`, the CSS/SCSS
imports and `$variable` overrides, `sass` if unused, `bootstrap-icons` if replaced. Add
a 5-line reset to `globals.css` (Reboot is gone).
