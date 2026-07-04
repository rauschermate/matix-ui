import type { ControlSpec, ControlValues } from './types';

/**
 * Control specs shared by LineChart, AreaChart, and BarChart: height, the
 * axis/grid/tooltip/legend/animate toggles, and the accessibility label.
 * Each chart's config composes this with its own selects (fill, curve,
 * stacked) placed ahead of it, preserving that page's existing control order.
 */
export function cartesianControls(labelPlaceholder: string): ControlSpec[] {
  return [
    {
      type: 'number',
      prop: 'height',
      label: 'Height',
      defaultValue: 280,
      min: 160,
      max: 480,
      step: 20,
    },
    { type: 'boolean', prop: 'showXAxis', label: 'Show X axis', defaultValue: true },
    { type: 'boolean', prop: 'showYAxis', label: 'Show Y axis', defaultValue: true },
    { type: 'boolean', prop: 'showGrid', label: 'Show grid', defaultValue: true },
    { type: 'boolean', prop: 'showTooltip', label: 'Show tooltip', defaultValue: true },
    { type: 'boolean', prop: 'showLegend', label: 'Show legend', defaultValue: true },
    { type: 'boolean', prop: 'animate', label: 'Animate', defaultValue: true },
    { type: 'boolean', prop: 'showLabel', label: 'Show label', defaultValue: false },
    {
      type: 'string',
      prop: 'label',
      label: 'Label',
      getLabel: (values: ControlValues) =>
        values.showLabel ? 'Label' : 'Label (accessibility only)',
      defaultValue: '',
      placeholder: labelPlaceholder,
    },
  ];
}
