/**
 * Shared categorical series palette for theme definitions.
 *
 * The @matixui/charts `charts` VarGroup (charts.stylex.ts) keys its dark values
 * on `@media (prefers-color-scheme: dark)` — correct for library consumers, but
 * the docs site drives dark mode through the appearance toggle (data-appearance),
 * which overrides tokens inline via applyThemeVars. Those inline overrides win
 * over the media query, so without explicit charts.* entries the palette would
 * stay frozen at the OS-preference values while every other color flips.
 *
 * Spreading these dicts into each theme's tokens.light / tokens.dark lets the
 * appearance toggle override the series palette exactly like colors.*. Values
 * mirror charts.stylex.ts (light = default, dark = the DARK media values);
 * themes inherit the default palette rather than defining bespoke chart colors.
 */

export const chartPaletteLight: Record<string, string> = {
  'charts.series1': '#2a78d6',
  'charts.series2': '#1baf7a',
  'charts.series3': '#eda100',
  'charts.series4': '#008300',
  'charts.series5': '#4a3aa7',
  'charts.series6': '#e34948',
  'charts.series7': '#e87ba4',
  'charts.series8': '#eb6834',
};

export const chartPaletteDark: Record<string, string> = {
  'charts.series1': '#3987e5',
  'charts.series2': '#199e70',
  'charts.series3': '#c98500',
  'charts.series4': '#008300',
  'charts.series5': '#9085e9',
  'charts.series6': '#e66767',
  'charts.series7': '#d55181',
  'charts.series8': '#d95926',
};
