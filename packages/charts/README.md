# @matixui/charts

Accessible SVG charts for React, from [matix/ui](https://github.com/rauschermate/matix-ui).
The charts use no third-party chart library. The matix tokens drive their colors, so
they follow your theme and dark mode.

Docs and live examples: [matixui.com/charts](https://matixui.com/charts)

## Install

```bash
bun add @matixui/charts @stylexjs/stylex
```

## Use

Import the CSS once, in your root layout or entry file:

```tsx
import '@matixui/charts/globals.css';
```

Import each chart from its own entry point:

```tsx
import { LineChart } from '@matixui/charts/line-chart';

export function Signups() {
  return (
    <LineChart
      series={[
        {
          id: 'signups',
          label: 'Signups',
          data: [
            { x: 0, y: 12 },
            { x: 1, y: 19 },
            { x: 2, y: 27 },
          ],
        },
      ]}
    />
  );
}
```

## Charts

AreaChart, BarChart, FunnelChart, LineChart, PieChart, RadarChart, RadialBarChart,
Sankey, Sparkline, and Treemap.

The charts do not need `@matixui/components`. You can use them in any React app.

## Requirements

- React 18.2 or 19
- `@stylexjs/stylex` 0.19.x

## License

MIT
