# From Ant Design

Covers `antd` v5 (design tokens, `ConfigProvider`, CSS-in-JS via `@ant-design/cssinjs`)
and v4 (Less variables). Ant Design is a very large catalog; expect more "compose" and
"keep" rows than with other systems. Log each gap.

## Detect

- `antd`, `@ant-design/icons`, `@ant-design/cssinjs`, `@ant-design/nextjs-registry`,
  `@ant-design/pro-components`, `antd-style`, `@ant-design/charts`.
- `<ConfigProvider theme={{ token, components, algorithm }}>`, `theme.darkAlgorithm`,
  `theme.compactAlgorithm`, `antd/dist/reset.css`, `<App>`, `message.*`,
  `notification.*`, `Modal.confirm`, `Form.useForm`, `Form.Item rules`.
- v4: `antd/dist/antd.css`, `modifyVars` in webpack/craco/vite Less config.

## Tokens → matix

Resolve the real values first: `theme.getDesignToken({ token, algorithm })` from `antd`
prints the full derived token set for the app's configuration. Do it for the light
config and, if used, the dark algorithm.

| Ant token                                                                               | matix                                                              | Notes                                                   |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------- |
| `colorPrimary`                                                                          | `seeds.primary`                                                    | `colorPrimaryHover/Active` derive; pin if exact         |
| `colorSuccess`, `colorWarning`, `colorError`, `colorInfo`                               | `seeds.success/warning/destructive/info`                           |                                                         |
| `colorBgBase`, `colorBgContainer`                                                       | `colors.bgBase`, `surface.bg`                                      |                                                         |
| `colorBgLayout`                                                                         | `colors.bgSubtle`                                                  | page shell background                                   |
| `colorBgElevated`                                                                       | `surface.bg`                                                       | popups                                                  |
| `colorFillSecondary`, `colorFillTertiary`                                               | `colors.bgMuted`, `colors.bgSubtle`                                | hover fills                                             |
| `colorText`, `colorTextBase`                                                            | `colors.fgBase`                                                    | Ant default is `rgba(0,0,0,0.88)`; use the resolved hex |
| `colorTextSecondary`                                                                    | `colors.fgSubtle`                                                  |                                                         |
| `colorTextTertiary`, `colorTextQuaternary`, `colorTextDisabled`, `colorTextPlaceholder` | `colors.fgMuted`                                                   |                                                         |
| `colorBorder`                                                                           | `colors.border`, `surface.borderColor`, `--mtx-field-border-color` |                                                         |
| `colorBorderSecondary`, `colorSplit`                                                    | `colors.borderSubtle`                                              |                                                         |
| `colorPrimaryBorder`, `controlOutline`                                                  | `colors.borderFocus`, `--mtx-field-ring`                           |                                                         |
| `colorBgMask`                                                                           | `colors.overlay`                                                   |                                                         |
| `borderRadius` (6), `borderRadiusSM` (4), `borderRadiusLG` (8), `borderRadiusXS` (2)    | `radii.md`, `sm`, `lg`, (`none`)                                   | identical defaults                                      |
| `fontFamily`                                                                            | `fontFamily.sans`                                                  |                                                         |
| `fontSize` (14), `fontSizeSM` (12), `fontSizeLG` (16), `fontSizeXL` (20)                | `fontSize.base`, `xs`, `lg`, `2xl`                                 |                                                         |
| `fontSizeHeading1..5` (38/30/24/20/16)                                                  | `fontSize['5xl'..'lg']`                                            | headings are semantic elements                          |
| `lineHeight` (1.5714)                                                                   | `lineHeight.normal`                                                |                                                         |
| `boxShadow`, `boxShadowSecondary`                                                       | `shadows.md`, `shadows.lg`                                         |                                                         |
| `controlHeight` (32), `SM` (24), `LG` (40)                                              | Button/Input `sm` (32) / `xs` (28) / `lg` (40)                     | Ant `middle` (32) is closest to matix `sm`; decide once |
| `padding*`, `margin*`, `sizeUnit` (4)                                                   | `spacing.*`                                                        | same 4px grid                                           |
| `motion*`                                                                               | not themeable                                                      |                                                         |
| `zIndexBase`, `zIndexPopupBase` (1000)                                                  | not themeable                                                      | see `03-coexistence.md` § 4                             |
| `components.Button.*` overrides                                                         | hooks (`--mtx-btn-*`) or theme                                     |                                                         |

Control height: Ant `middle` controls are 32px; matix `md` is ~36px. For "keep the
current look", either use `size="sm"` everywhere (adapter default) or accept 36px.
Ask the user; record the decision.

Dark mode: `algorithm: theme.darkAlgorithm` toggled by app state → `forceDark`.
`compactAlgorithm` → `MatixProvider density="compact"`.

## Components → matix

| Ant Design                                                                                                                 | matix                                                         | Notes                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button type="primary"`                                                                                                    | `Button variant="solid"`                                      | `danger` → `variant="destructive"`; `size small/middle/large` → `sm/md/lg` (or `xs/sm/md` for exact heights); `loading` → `disabled` + `Spinner`; `icon` → child; `block` → `sx` width 100%; `shape="circle"` → `IconButton` |
| `Button type="default"`                                                                                                    | `Button variant="outline"`                                    |                                                                                                                                                                                                                              |
| `Button type="dashed"`                                                                                                     | `Button variant="outline"` + `sx` `{ borderStyle: 'dashed' }` |                                                                                                                                                                                                                              |
| `Button type="text"`                                                                                                       | `Button variant="ghost"`                                      |                                                                                                                                                                                                                              |
| `Button type="link"`                                                                                                       | `Button variant="link"`                                       |                                                                                                                                                                                                                              |
| `Button ghost`                                                                                                             | `Button variant="ghost"`                                      | on dark backgrounds use `sx` color                                                                                                                                                                                           |
| `Input`, `Input.Password`, `Input.Search`                                                                                  | `Input`                                                       | `prefix/suffix` same; `addonBefore/After` → `prefix/suffix`; `allowClear` → `suffix` with an `IconButton`; `status="error"` → `Field error`                                                                                  |
| `Input.TextArea`                                                                                                           | `Textarea`                                                    | `autoSize` → `autoResize`                                                                                                                                                                                                    |
| `InputNumber`                                                                                                              | `NumberField`                                                 |                                                                                                                                                                                                                              |
| `Select` (single)                                                                                                          | `Select options`                                              | `options` shape `{ value, label }` is identical; `onChange(value)` → `onValueChange(value)`                                                                                                                                  |
| `Select showSearch`, `AutoComplete`                                                                                        | `Combobox`                                                    |                                                                                                                                                                                                                              |
| `Select mode="multiple" / "tags"`                                                                                          | none                                                          | keep Ant for that field, or compose with `Checkbox`es in a `Popover`                                                                                                                                                         |
| `Cascader`, `TreeSelect`, `Transfer`, `Mentions`                                                                           | none                                                          | keep                                                                                                                                                                                                                         |
| `Checkbox`, `Checkbox.Group`                                                                                               | `Checkbox` / compose                                          | `onChange(e)` → `onCheckedChange(checked)`                                                                                                                                                                                   |
| `Radio`, `Radio.Group`                                                                                                     | `RadioGroup options`                                          | `Radio.Button` (segmented look) → `Tabs variant="pill"`                                                                                                                                                                      |
| `Switch`                                                                                                                   | `Switch`                                                      | `checkedChildren` labels not supported                                                                                                                                                                                       |
| `Slider`                                                                                                                   | `Slider`                                                      | `range` and `marks` not supported                                                                                                                                                                                            |
| `DatePicker`                                                                                                               | `DatePicker`                                                  | dayjs → `Date`; `format` → `formatValue`; `disabledDate` → `isDateDisabled`                                                                                                                                                  |
| `DatePicker.RangePicker`                                                                                                   | `DateRangePicker`                                             |                                                                                                                                                                                                                              |
| `TimePicker`, `DatePicker showTime`                                                                                        | none                                                          | keep                                                                                                                                                                                                                         |
| `Form`, `Form.Item` (`rules`, `useForm`)                                                                                   | `Form` + `Field` + react-hook-form or native validation       | Ant validation runs in the form store; matix has none. Pick RHF + zod (or Formik) and move `rules` into the schema. Big change — plan it per form and confirm with the user                                                  |
| `Upload`, `Rate`, `ColorPicker`                                                                                            | none                                                          | keep                                                                                                                                                                                                                         |
| `Modal`                                                                                                                    | `Dialog.Root/Portal/Backdrop/Popup/Title/Description`         | `open/onCancel/onOk` → `open/onOpenChange` + your buttons; `footer` → a `div` with `Button`s; `title` → `Title`; `width` → `sx` on `Popup`                                                                                   |
| `Modal.confirm/info/warning/error`                                                                                         | `AlertDialog` (declarative)                                   | replace the imperative call with state + `AlertDialog.Root open`                                                                                                                                                             |
| `Drawer placement`                                                                                                         | `Drawer.Popup side`                                           | `left/right/top/bottom` same words; `extra` → content in `Popup`                                                                                                                                                             |
| `Dropdown menu={{ items }}`                                                                                                | `Menu.Root/Trigger/Portal/Positioner/Popup/Item`              | `items[]` → `Menu.Item` children; `type: 'divider'` → `Separator`; `children` → `SubmenuTrigger`; `danger` → `Item destructive`                                                                                              |
| `Menu` (sider / horizontal navigation)                                                                                     | `NavigationMenu` (horizontal) or `nav` + links with `sx`      | `selectedKeys` → `Link active`                                                                                                                                                                                               |
| `Popover`                                                                                                                  | `Popover.*`                                                   | `content/title` → `Popup` children / `Title`; `trigger="hover"` → small wrapper or `Tooltip`                                                                                                                                 |
| `Popconfirm`                                                                                                               | `AlertDialog` or `Popover` with two `Button`s                 |                                                                                                                                                                                                                              |
| `Tooltip title`                                                                                                            | `Tooltip.*`                                                   | `placement` → `Positioner side/align`                                                                                                                                                                                        |
| `message.success/error/info/warning/loading`                                                                               | `useToast().toast({ title, variant })`                        | static API → hook. Create `src/lib/toast.ts` that stores the `toast` function from a mounted bridge component, so non-component code can still call it                                                                       |
| `notification.open`                                                                                                        | `useToast().toast({ title, description, variant, duration })` | `placement` → `ToastProvider position`                                                                                                                                                                                       |
| `Alert type`                                                                                                               | `AlertBanner variant`                                         | `success/info/warning/error` same words; `message` → `title`; `description` same; `closable` → close button in children; `banner` → `sx`                                                                                     |
| `Progress` (line)                                                                                                          | `Progress`                                                    | `percent` → `value`; circle/dashboard → none                                                                                                                                                                                 |
| `Spin`                                                                                                                     | `Spinner`                                                     | `Spin` wrapping content → overlay `div` + `Spinner`                                                                                                                                                                          |
| `Skeleton`                                                                                                                 | `Skeleton`                                                    | `Skeleton.Avatar/Input/Button` → variants                                                                                                                                                                                    |
| `Result`, `Empty`                                                                                                          | app-level with tokens                                         |                                                                                                                                                                                                                              |
| `Tabs items`                                                                                                               | `Tabs.Root/List/Tab/Panel`                                    | `items[].key/label/children` → `Tab value` + `Panel value`; `type="card"` → `variant="pill"`                                                                                                                                 |
| `Collapse items`                                                                                                           | `Accordion.*`                                                 | `activeKey` strings → index arrays                                                                                                                                                                                           |
| `Table columns/dataSource`                                                                                                 | `DataTable` + TanStack, or `Table` for static data            | `columns[].dataIndex/render` → `ColumnDef accessorKey/cell`; `rowSelection`, `pagination`, sorting → TanStack; `expandable`, column filters UI → gaps                                                                        |
| `Tag`                                                                                                                      | `Badge`                                                       | `color` → variant/`sx`; `closable` → `IconButton`                                                                                                                                                                            |
| `Badge count/dot`                                                                                                          | none                                                          | compose (see `from-mui.md`)                                                                                                                                                                                                  |
| `Avatar`, `Avatar.Group`                                                                                                   | `Avatar` / compose                                            |                                                                                                                                                                                                                              |
| `Card`                                                                                                                     | `Card/Header/Title/Body/Footer`                               | `title/extra` → `Header` children; `actions` → `Footer`; `bordered={false}` → `variant="ghost"`                                                                                                                              |
| `Divider`                                                                                                                  | `Separator`                                                   | text-in-divider not supported                                                                                                                                                                                                |
| `Breadcrumb items`                                                                                                         | `Breadcrumb.*`                                                |                                                                                                                                                                                                                              |
| `Pagination`                                                                                                               | `Pagination.*`                                                | link-based; app owns page state                                                                                                                                                                                              |
| `Steps`, `Timeline`, `Tour`, `Watermark`, `Statistic`, `Descriptions`, `Tree`, `Calendar` (full page), `Carousel`, `Image` | none                                                          | keep or app-level                                                                                                                                                                                                            |
| `Typography.Title/Text/Paragraph/Link`                                                                                     | semantic elements + `sx`                                      | `type="secondary"` → `colors.fgSubtle`; `copyable/ellipsis` → own                                                                                                                                                            |
| `Space`, `Flex`, `Row/Col`, `Layout/Sider/Header/Content`                                                                  | semantic HTML + `stylex.create`                               | `Row gutter` → `gap`; `Col span` → grid columns                                                                                                                                                                              |
| `Segmented`                                                                                                                | `Tabs variant="pill"` or `Toggle`s                            |                                                                                                                                                                                                                              |
| `Anchor`, `Affix`, `BackTop`, `FloatButton`                                                                                | none                                                          | app-level                                                                                                                                                                                                                    |
| `ConfigProvider locale`                                                                                                    | none                                                          | matix formats dates through `formatValue`; strings are your own                                                                                                                                                              |
| `@ant-design/icons`                                                                                                        | keep, or lucide-react                                         | Ant icons scale with `fontSize`; wrap in a `span` with `sx` `{ fontSize: '1em' }`                                                                                                                                            |
| `@ant-design/charts`, `@ant-design/plots`                                                                                  | `@matix/charts`                                               | `from-other-systems.md` § Charts                                                                                                                                                                                             |

## Imperative APIs

Ant relies on static calls (`message`, `notification`, `Modal.confirm`). matix is
declarative. Pattern for toasts:

```tsx
// src/lib/toast-bridge.tsx
'use client';
import { useEffect } from 'react';
import { useToast } from '@matix/components/toast';

type Toast = ReturnType<typeof useToast>['toast'];
let impl: Toast | null = null;
export const toast: Toast = (item) => {
  if (!impl) throw new Error('ToastBridge is not mounted');
  return impl(item);
};
export function ToastBridge() {
  const { toast: t } = useToast();
  useEffect(() => {
    impl = t;
    return () => {
      impl = null;
    };
  }, [t]);
  return null;
}
```

Mount `<ToastBridge />` inside `<ToastProvider>` once. Replace `message.success(text)`
with `toast({ title: text, variant: 'success' })`. Confirms become state-driven
`AlertDialog`s in the component that triggered them.

## Styles

`antd-style` `createStyles` / `css` → `stylex.create`. Class overrides like
`.ant-btn-primary { … }` in global CSS → theme tokens or hooks. `styles`/`classNames`
props on Ant components → matix `sx` on the matching part.

## Cascade and runtime

`antd/dist/reset.css` is unlayered → `useCSSLayers: false`. Ant v5 injects styles at
runtime through cssinjs; keep `@ant-design/nextjs-registry` / `StyleProvider` until
Phase 7.

## Clean up (Phase 7)

Remove `antd`, `@ant-design/*`, `antd-style`, the cssinjs registry, `reset.css`, Less
config (v4), and `ConfigProvider`.
