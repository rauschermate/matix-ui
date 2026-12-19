// @matixui/charts — zero-dependency SVG charts.
// Architecture decision record: docs/research/charting-library-evaluation.md
//
// Prefer the per-chart subpath imports (`@matixui/charts/line-chart`) so
// consumers only pull the charts they use.

export { LineChart } from './line-chart';
export type { LineChartProps } from './line-chart';
export { AreaChart } from './area-chart';
export type { AreaChartProps, AreaFill } from './area-chart';
export { BarChart } from './bar-chart';
export type { BarChartProps, BarFill, BarSeries } from './bar-chart';
export { Sparkline } from './sparkline';
export type { SparklineProps } from './sparkline';
export { PieChart } from './pie-chart';
export type { PieChartProps, PieFill } from './pie-chart';
export { RadialBarChart } from './radial-bar-chart';
export type { RadialBarChartProps, RadialBarFill } from './radial-bar-chart';
export { Treemap } from './treemap';
export type { TreemapColorBy, TreemapDatum, TreemapFill, TreemapProps } from './treemap';
export { FunnelChart } from './funnel-chart';
export type { FunnelChartProps, FunnelFill } from './funnel-chart';
export { RadarChart } from './radar-chart';
export type { RadarChartProps, RadarSeries } from './radar-chart';
export { Sankey } from './sankey';
export type { SankeyProps, SankeyNodeInput, SankeyLinkInput } from './sankey';
export type {
  ChartAccessibilityProps,
  ChartLabels,
  ChartDatum,
  ChartFormatterContext,
  ChartFormatters,
  ChartFill,
  ChartFormattingProps,
  ChartPoint,
  ChartX,
  ChartSeries,
  ResponsiveChartSizeProps,
} from './core/types';
export type { CurveType } from './core/path';
export type { ChartPalette, ChartPaletteProps } from './internal/palette.styles';
