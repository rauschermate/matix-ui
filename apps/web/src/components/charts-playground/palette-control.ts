import type { ControlSpec } from './types';

/** The `palette` prop, shared by every chart that colors more than one series. */
export const paletteControl: ControlSpec = {
  type: 'select',
  prop: 'palette',
  label: 'Palette',
  options: ['categorical', 'sequential'],
  defaultValue: 'categorical',
};
