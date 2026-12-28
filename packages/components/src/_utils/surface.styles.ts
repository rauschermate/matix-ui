import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';

// A surface with a backdrop filter is the only backdrop its content can see, so
// a second blur inside it costs GPU time and shows nothing. Put `surfaceMarker`,
// `surfaceStyles`, and `data-surface` on each such surface. The hooks
// turn off the blur of the controls. A surface that can sit in another one reads
// the attribute through `when.ancestor`, because it needs its own `surface.blur`.
export const surfaceMarker = stylex.defaultMarker();

export const surfaceStyles = stylex.create({
  // Literal names: the package build does not inline `[hooks.x]` as a property.
  controls: {
    '--mtx-btn-backdrop-filter': 'none',
    '--mtx-btn-backdrop-filter-hover': 'none',
    '--mtx-field-backdrop-filter': 'none',
    '--mtx-tabs-pill-list-backdrop': 'none',
  },
  // Not for Sidebar and Calendar, which read the panel hooks themselves.
  panels: {
    '--mtx-panel-backdrop-filter': 'none',
    '--mtx-panel-bg': `var(${hooks.panelBgNested})`,
  },
});
