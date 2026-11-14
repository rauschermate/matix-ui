import type { ThemeSliderControl } from './types';

/** Stroke weight of the built-in icons. 1.5 matches Heroicons, and 2 matches Lucide. */
export const iconStrokeControl: ThemeSliderControl = {
  type: 'slider',
  key: 'iconStroke',
  label: 'Icon Stroke',
  min: 1,
  max: 2.5,
  step: 0.25,
  unit: '',
  defaultValue: 1.75,
  tokens: { '--mtx-icon-stroke-width': (v) => `${v}` },
  format: (v) => `${v}`,
};
