import type { ReactNode } from 'react';

export type ControlSpec =
  | { type: 'select'; prop: string; label: string; options: string[]; defaultValue: string }
  | { type: 'boolean'; prop: string; label: string; defaultValue: boolean }
  | {
      type: 'number';
      prop: string;
      label: string;
      defaultValue: number;
      min: number;
      max: number;
      step: number;
    }
  | {
      type: 'string';
      prop: string;
      label: string;
      defaultValue: string;
      placeholder?: string;
      /** Compute the display label from the current values (e.g. reacting to another control). */
      getLabel?: (values: ControlValues) => string;
    };

export type ControlValue = string | number | boolean;
export type ControlValues = Record<string, ControlValue>;

export interface PlaygroundConfig {
  /** Display name shown in the page heading, e.g. `'LineChart'`. */
  componentName: string;
  /** Subpath import used in the generated code, e.g. `'@matix/charts/line-chart'`. */
  importPath: string;
  controls: ControlSpec[];
  /** Renders the live chart with the current control values applied as props. */
  renderChart: (values: ControlValues) => ReactNode;
  /** Builds the full copy-pasteable code string (import + JSX) for the Code tab. */
  buildCode: (values: ControlValues) => string;
}

/** Initial control state, derived from each control's `defaultValue`. */
export function defaultValues(controls: ControlSpec[]): ControlValues {
  return Object.fromEntries(controls.map((control) => [control.prop, control.defaultValue]));
}
