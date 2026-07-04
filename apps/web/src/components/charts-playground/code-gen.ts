import type { ControlSpec, ControlValues } from './types';

/**
 * Formats every control whose current value differs from its default as a
 * JSX prop line (2-space indented). Booleans/numbers/enums use `{}`,
 * strings use quotes. Controls at their default value are omitted so the
 * generated code stays minimal.
 */
export function formatChangedProps(controls: ControlSpec[], values: ControlValues): string {
  const lines: string[] = [];
  for (const control of controls) {
    const value = values[control.prop];
    if (value === control.defaultValue) continue;
    if (control.type === 'string' || control.type === 'select') {
      lines.push(`  ${control.prop}="${value}"`);
    } else if (value === true) {
      // A boolean switched on from a false default reads best as a bare prop.
      lines.push(`  ${control.prop}`);
    } else {
      lines.push(`  ${control.prop}={${value}}`);
    }
  }
  return lines.join('\n');
}
