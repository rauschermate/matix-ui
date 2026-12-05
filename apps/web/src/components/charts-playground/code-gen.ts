import type { ControlSpec, ControlValues } from './types';

/**
 * JSX string attribute values go through HTML entity decoding (not JS escape
 * sequences), so a literal `"` in the source must be written as `&quot;` to
 * stay inside the attribute instead of closing it early.
 */
function escapeJsxAttributeValue(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

/**
 * Formats every control whose current value differs from its default as a
 * JSX prop line (2-space indented). Booleans/numbers use `{}`, strings and
 * selects use quotes (escaped for safe JSX embedding). Controls at their
 * default value are omitted so the generated code stays minimal.
 */
export function formatChangedProps(controls: ControlSpec[], values: ControlValues): string {
  const lines: string[] = [];
  for (const control of controls) {
    const value = values[control.prop];
    if (value === control.defaultValue) continue;
    if (control.type === 'string' || control.type === 'select') {
      lines.push(`  ${control.prop}="${escapeJsxAttributeValue(String(value))}"`);
    } else if (value === true) {
      // A boolean switched on from a false default reads best as a bare prop.
      lines.push(`  ${control.prop}`);
    } else {
      lines.push(`  ${control.prop}={${value}}`);
    }
  }
  return lines.join('\n');
}

interface SeriesMeta {
  id: string;
  label: string;
  /** Name of the local variable holding this series' data array. */
  varName: string;
}

/** Renders a `series={[...]}` JSX prop block referencing local data variables. */
export function renderSeriesJsx(series: SeriesMeta[]): string {
  const rows = series.map((s) => `    { id: '${s.id}', label: '${s.label}', data: ${s.varName} },`);
  return `series={[\n${rows.join('\n')}\n  ]}`;
}

interface BuildChartCodeOptions {
  /** Component name, e.g. `'LineChart'`. */
  importName: string;
  /** Subpath import used in the generated code, e.g. `'@matixui/charts/line-chart'`. */
  importPath: string;
  /** Dataset `const` declarations, rendered above the JSX. */
  datasetCode: string;
  /** The chart's non-changeable JSX props (e.g. `categories={categories}\n  series={[...]}` or `data={data}`). */
  jsxProps: string;
  controls: ControlSpec[];
  values: ControlValues;
}

/** Builds the full copy-pasteable code string (import + dataset + JSX) for a chart's Code tab. */
export function buildChartCode({
  importName,
  importPath,
  datasetCode,
  jsxProps,
  controls,
  values,
}: BuildChartCodeOptions): string {
  const props = formatChangedProps(controls, values);
  const propsBlock = props ? `\n${props}` : '';
  return `import { ${importName} } from '${importPath}';

${datasetCode}

<${importName}
  ${jsxProps}${propsBlock}
/>`;
}
