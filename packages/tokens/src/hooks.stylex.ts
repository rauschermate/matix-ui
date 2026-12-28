import * as stylex from '@stylexjs/stylex';

/**
 * The `--mtx-*` component hook contract — every custom property a matix/ui
 * component reads through `var()`, as compile-time constants.
 *
 * Hooks exist because themes authored as plain CSS need literal names:
 * `defineVars` hashes its identifiers, so no static stylesheet can set them.
 * These are the OTHER half of the theming contract next to the StyleX tokens
 * — see `themes/types.ts` (ThemeHooks) and `scripts/generate-theme-css.mjs`.
 *
 * `defineConsts` inlines each name at compile time, so components composing
 * `var(${hooks.btnShadow}, none)` pay zero runtime cost — while a typo'd
 * hook is a type error instead of a silently dead style. Themes are checked
 * against this manifest by `hooks.test.ts`; theme-internal variables (e.g.
 * `--mtx-skeu-*`, `--clay-*`) are namespaced and deliberately not listed.
 *
 * Fallback cascade convention: `--mtx-<component>-<variant>-<prop>-<state>`
 * falls back through the variant hook to the base component hook to the
 * token default. Components own the chain; themes opt in per level.
 */
export const hooks: {
  iconStrokeWidth: string;
  chartSequential: string;
  primaryText: string;
  btnBackdropFilter: string;
  btnBackdropFilterHover: string;
  btnDestructiveBg: string;
  btnDestructiveBgActive: string;
  btnDestructiveBgHover: string;
  btnDestructiveBorder: string;
  btnDestructiveBorderWidth: string;
  btnDestructiveColor: string;
  btnDestructiveImage: string;
  btnDestructiveImageHover: string;
  btnDestructiveShadow: string;
  btnDestructiveShadowHover: string;
  btnGhostBackdrop: string;
  btnGhostBackdropHover: string;
  btnGhostColor: string;
  btnGhostImage: string;
  btnGhostImageHover: string;
  btnGhostShadow: string;
  btnGhostShadowHover: string;
  btnImage: string;
  btnImageActive: string;
  btnImageHover: string;
  btnLinkBackdrop: string;
  btnLinkColor: string;
  btnLinkDecoration: string;
  btnLinkDecorationColor: string;
  btnLinkDecorationColorHover: string;
  btnLinkDecorationHover: string;
  btnLinkImage: string;
  btnLinkShadow: string;
  btnLinkUnderlineOffset: string;
  btnOutlineBorder: string;
  btnOutlineBorderWidth: string;
  btnOutlineColor: string;
  btnOutlineImage: string;
  btnOutlineImageHover: string;
  btnOutlineShadow: string;
  btnOutlineShadowHover: string;
  btnShadow: string;
  btnShadowActive: string;
  btnShadowHover: string;
  btnSoftBg: string;
  btnSoftBgActive: string;
  btnSoftBgHover: string;
  btnSoftBorder: string;
  btnSoftBorderWidth: string;
  btnSoftColor: string;
  btnSoftImage: string;
  btnSoftImageHover: string;
  btnSoftShadow: string;
  btnSoftShadowHover: string;
  btnSolidImage: string;
  btnSolidImageActive: string;
  btnSolidImageHover: string;
  btnSolidShadow: string;
  btnSolidShadowActive: string;
  btnSolidShadowHover: string;
  btnRadius: string;
  btnTransform: string;
  btnTransformActive: string;
  btnTransformHover: string;
  fieldBackdropFilter: string;
  fieldBg: string;
  fieldBorderColor: string;
  fieldBorderWidth: string;
  fieldImage: string;
  fieldRing: string;
  fieldShadow: string;
  checkBorderColor: string;
  togglePressedBg: string;
  togglePressedBorderColor: string;
  kbdSeparatorColor: string;
  panelBackdropFilter: string;
  panelBg: string;
  panelBgNested: string;
  switchBackdropFilter: string;
  switchBackdropFilterHover: string;
  switchImage: string;
  switchImageChecked: string;
  switchImageHover: string;
  switchShadow: string;
  switchShadowChecked: string;
  switchShadowCheckedHover: string;
  switchShadowHover: string;
  switchThumbBg: string;
  sliderThumbBackdropFilterActive: string;
  sliderThumbBg: string;
  sliderThumbBgActive: string;
  sliderThumbBorderWidth: string;
  sliderThumbHeight: string;
  sliderThumbHeightActive: string;
  sliderThumbImage: string;
  sliderThumbShadow: string;
  sliderThumbShadowActive: string;
  sliderThumbWidth: string;
  sliderThumbWidthActive: string;
  sliderTrackBg: string;
  sliderTrackImage: string;
  sliderTrackShadow: string;
  sliderTrackSize: string;
  tabsPillListBackdrop: string;
  tabsPillListImage: string;
  tabsPillListShadow: string;
  tabsPillImage: string;
  tabsPillRadius: string;
  tabsPillShadow: string;
  progressBackdropFilter: string;
  progressBg: string;
  progressImage: string;
  progressShadow: string;
  skeletonBg: string;
  overlayBackdropFilter: string;
  colorScheme: string;
} = stylex.defineConsts({
  // ── Built-in icons ──
  iconStrokeWidth: '--mtx-icon-stroke-width',
  // ── Charts ──
  // The seed of the sequential chart palette. Unset, it falls back to the
  // primary color at the chart, so a subtree theme of the primary still reaches it.
  chartSequential: '--mtx-chart-sequential',
  // ── Primary color as text (selected option, today, link) ──
  primaryText: '--mtx-primary-text',
  // ── Button ──
  btnBackdropFilter: '--mtx-btn-backdrop-filter',
  btnBackdropFilterHover: '--mtx-btn-backdrop-filter-hover',
  btnDestructiveBg: '--mtx-btn-destructive-bg',
  btnDestructiveBgActive: '--mtx-btn-destructive-bg-active',
  btnDestructiveBgHover: '--mtx-btn-destructive-bg-hover',
  btnDestructiveBorder: '--mtx-btn-destructive-border',
  btnDestructiveBorderWidth: '--mtx-btn-destructive-border-width',
  btnDestructiveColor: '--mtx-btn-destructive-color',
  btnDestructiveImage: '--mtx-btn-destructive-image',
  btnDestructiveImageHover: '--mtx-btn-destructive-image-hover',
  btnDestructiveShadow: '--mtx-btn-destructive-shadow',
  btnDestructiveShadowHover: '--mtx-btn-destructive-shadow-hover',
  btnGhostBackdrop: '--mtx-btn-ghost-backdrop',
  btnGhostBackdropHover: '--mtx-btn-ghost-backdrop-hover',
  btnGhostColor: '--mtx-btn-ghost-color',
  btnGhostImage: '--mtx-btn-ghost-image',
  btnGhostImageHover: '--mtx-btn-ghost-image-hover',
  btnGhostShadow: '--mtx-btn-ghost-shadow',
  btnGhostShadowHover: '--mtx-btn-ghost-shadow-hover',
  btnImage: '--mtx-btn-image',
  btnImageActive: '--mtx-btn-image-active',
  btnImageHover: '--mtx-btn-image-hover',
  btnLinkBackdrop: '--mtx-btn-link-backdrop',
  btnLinkColor: '--mtx-btn-link-color',
  btnLinkDecoration: '--mtx-btn-link-decoration',
  btnLinkDecorationColor: '--mtx-btn-link-decoration-color',
  btnLinkDecorationColorHover: '--mtx-btn-link-decoration-color-hover',
  btnLinkDecorationHover: '--mtx-btn-link-decoration-hover',
  btnLinkImage: '--mtx-btn-link-image',
  btnLinkShadow: '--mtx-btn-link-shadow',
  btnLinkUnderlineOffset: '--mtx-btn-link-underline-offset',
  btnOutlineBorder: '--mtx-btn-outline-border',
  btnOutlineBorderWidth: '--mtx-btn-outline-border-width',
  btnOutlineColor: '--mtx-btn-outline-color',
  btnOutlineImage: '--mtx-btn-outline-image',
  btnOutlineImageHover: '--mtx-btn-outline-image-hover',
  btnOutlineShadow: '--mtx-btn-outline-shadow',
  btnOutlineShadowHover: '--mtx-btn-outline-shadow-hover',
  btnShadow: '--mtx-btn-shadow',
  btnShadowActive: '--mtx-btn-shadow-active',
  btnShadowHover: '--mtx-btn-shadow-hover',
  btnSoftBg: '--mtx-btn-soft-bg',
  btnSoftBgActive: '--mtx-btn-soft-bg-active',
  btnSoftBgHover: '--mtx-btn-soft-bg-hover',
  btnSoftBorder: '--mtx-btn-soft-border',
  btnSoftBorderWidth: '--mtx-btn-soft-border-width',
  btnSoftColor: '--mtx-btn-soft-color',
  btnSoftImage: '--mtx-btn-soft-image',
  btnSoftImageHover: '--mtx-btn-soft-image-hover',
  btnSoftShadow: '--mtx-btn-soft-shadow',
  btnSoftShadowHover: '--mtx-btn-soft-shadow-hover',
  btnSolidImage: '--mtx-btn-solid-image',
  btnSolidImageActive: '--mtx-btn-solid-image-active',
  btnSolidImageHover: '--mtx-btn-solid-image-hover',
  btnSolidShadow: '--mtx-btn-solid-shadow',
  btnSolidShadowActive: '--mtx-btn-solid-shadow-active',
  btnSolidShadowHover: '--mtx-btn-solid-shadow-hover',
  btnRadius: '--mtx-btn-radius',
  btnTransform: '--mtx-btn-transform',
  btnTransformActive: '--mtx-btn-transform-active',
  btnTransformHover: '--mtx-btn-transform-hover',
  // ── Field (Input / Textarea) ──
  fieldBackdropFilter: '--mtx-field-backdrop-filter',
  fieldBg: '--mtx-field-bg',
  fieldBorderColor: '--mtx-field-border-color',
  fieldBorderWidth: '--mtx-field-border-width',
  fieldImage: '--mtx-field-image',
  fieldRing: '--mtx-field-ring',
  fieldShadow: '--mtx-field-shadow',
  // ── Checkbox / Radio ──
  // Unset, it falls back to the field border color.
  checkBorderColor: '--mtx-check-border-color',
  // ── Toggle (pressed) ──
  togglePressedBg: '--mtx-toggle-pressed-bg',
  togglePressedBorderColor: '--mtx-toggle-pressed-border-color',
  // ── Kbd ──
  kbdSeparatorColor: '--mtx-kbd-separator-color',
  // ── Panel (Sidebar, Calendar) ──
  panelBackdropFilter: '--mtx-panel-backdrop-filter',
  panelBg: '--mtx-panel-bg',
  // A Calendar or a contained Table inside another surface.
  panelBgNested: '--mtx-panel-bg-nested',
  // ── Switch ──
  switchBackdropFilter: '--mtx-switch-backdrop-filter',
  switchBackdropFilterHover: '--mtx-switch-backdrop-filter-hover',
  switchImage: '--mtx-switch-image',
  switchImageChecked: '--mtx-switch-image-checked',
  switchImageHover: '--mtx-switch-image-hover',
  switchShadow: '--mtx-switch-shadow',
  switchShadowChecked: '--mtx-switch-shadow-checked',
  switchShadowCheckedHover: '--mtx-switch-shadow-checked-hover',
  switchShadowHover: '--mtx-switch-shadow-hover',
  switchThumbBg: '--mtx-switch-thumb-bg',
  // ── Slider ──
  sliderThumbBackdropFilterActive: '--mtx-slider-thumb-backdrop-filter-active',
  sliderThumbBg: '--mtx-slider-thumb-bg',
  sliderThumbBgActive: '--mtx-slider-thumb-bg-active',
  sliderThumbBorderWidth: '--mtx-slider-thumb-border-width',
  sliderThumbHeight: '--mtx-slider-thumb-height',
  sliderThumbHeightActive: '--mtx-slider-thumb-height-active',
  sliderThumbImage: '--mtx-slider-thumb-image',
  sliderThumbShadow: '--mtx-slider-thumb-shadow',
  sliderThumbShadowActive: '--mtx-slider-thumb-shadow-active',
  sliderThumbWidth: '--mtx-slider-thumb-width',
  sliderThumbWidthActive: '--mtx-slider-thumb-width-active',
  sliderTrackBg: '--mtx-slider-track-bg',
  sliderTrackImage: '--mtx-slider-track-image',
  sliderTrackShadow: '--mtx-slider-track-shadow',
  sliderTrackSize: '--mtx-slider-track-size',
  // ── Tabs (pill variant only — the default variant has no surface) ──
  tabsPillListBackdrop: '--mtx-tabs-pill-list-backdrop',
  tabsPillListImage: '--mtx-tabs-pill-list-image',
  tabsPillListShadow: '--mtx-tabs-pill-list-shadow',
  tabsPillImage: '--mtx-tabs-pill-image',
  tabsPillRadius: '--mtx-tabs-pill-radius',
  tabsPillShadow: '--mtx-tabs-pill-shadow',
  // ── Progress ──
  progressBackdropFilter: '--mtx-progress-backdrop-filter',
  progressBg: '--mtx-progress-bg',
  progressImage: '--mtx-progress-image',
  progressShadow: '--mtx-progress-shadow',
  // ── Skeleton ──
  skeletonBg: '--mtx-skeleton-bg',
  // ── Modal backdrop (Dialog, AlertDialog, Drawer) ──
  overlayBackdropFilter: '--mtx-overlay-backdrop-filter',
  // ── Forced appearance (`light` or `dark`), set by appearance.css ──
  colorScheme: '--mtx-color-scheme',
});
