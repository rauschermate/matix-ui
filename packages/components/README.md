# @matix/components

Accessible React components for [matix/ui](https://github.com/rauschermate/matix-ui).
[Base UI](https://base-ui.com) gives the behavior and the accessibility. [StyleX](https://stylexjs.com)
gives the styles, compiled at build time. The package ships precompiled CSS, so the
components need no compiler and no runtime CSS.

Docs and live examples: [matixui.com](https://matixui.com)

## Install

```bash
bun add @matix/components @matix/tokens @stylexjs/stylex @base-ui/react
```

`DataTable` also needs `@tanstack/react-table` 9.

## Use

Import the CSS once, in your root layout or entry file. Without it, the components
render unstyled, with no error.

```tsx
import '@matix/components/globals.css';
```

Import each component from its own entry point. The barrel `@matix/components` works,
but it ships more code.

```tsx
import { Button } from '@matix/components/button';
import { Card } from '@matix/components/card';

export function Welcome() {
  return (
    <Card>
      <Card.Body>
        <Button variant="solid">Continue</Button>
      </Card.Body>
    </Card>
  );
}
```

AlertBanner, Avatar, Badge, Breadcrumb, Card, Code, Kbd, Pagination, Separator, Skeleton,
Spinner, Table, and VisuallyHidden are server components. They send no JavaScript to the
client.

## Components

- **Foundation:** Avatar, Badge, Button, IconButton, Separator, Skeleton, Spinner,
  Toggle, VisuallyHidden
- **Forms:** Calendar, Checkbox, Combobox, DatePicker, DateRangePicker, Field, Fieldset,
  Form, Input, NumberField, RadioGroup, Select, Slider, Switch, Textarea
- **Overlays:** AlertDialog, Dialog, Drawer, Menu, Popover, Tooltip
- **Navigation:** Accordion, Breadcrumb, Collapsible, NavigationMenu, Pagination,
  ScrollArea, Tabs
- **Feedback:** AlertBanner, Progress, Toast
- **Display:** Card, Code, DataTable, Kbd, Table
- **Utilities:** DirectionProvider (right-to-left), `useRowSelection`

## Custom styles

Change the look with component props, a theme from `@matix/tokens`, or the typed `sx`
prop. The components have no root `className`. Your own StyleX styles need the StyleX
compiler. The [installation guide](https://matixui.com/docs/installation) shows the setup.

## Requirements

- React and React DOM 18.2 or 19
- `@base-ui/react` 1.9 or later 1.x
- `@stylexjs/stylex` 0.19.x

## License

MIT
