# @matixui/core

Shared utilities for [matix/ui](https://github.com/rauschermate/matix-ui). The matix
component and chart packages use it. `@matixui/components` installs it for you.

Docs: [matixui.com](https://matixui.com)

## Install

```bash
bun add @matixui/core @stylexjs/stylex
```

## Exports

- `MatixProvider`: optional settings that only the overlay components read.
  `animate={false}` turns overlay animations off. `density` takes `'compact'`, `'regular'`,
  or `'comfortable'`.
- `sx()`: turns StyleX styles into a `className` string. It skips `false`, `null`, and
  `undefined`.
- `useControllableState()` and `useComposedRefs()`: hooks for your own components.
- `animationStyles` and `overlayAnimations`: the StyleX animation presets the overlays use.
- The types `SxProp`, `HTMLProps`, and `ForwardRefComponent`.

```tsx
import { MatixProvider } from '@matixui/core';

export function App({ children }: { children: React.ReactNode }) {
  return <MatixProvider density="compact">{children}</MatixProvider>;
}
```

## Requirements

- React 18.2 or 19
- `@stylexjs/stylex` 0.19.x

## License

MIT
