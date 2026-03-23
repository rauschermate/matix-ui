import * as stylex from '@stylexjs/stylex';

/**
 * Matix UI animation keyframes — Emil Kowalski principles applied.
 *
 * Core rules observed throughout:
 *
 *   1. ONLY animate `opacity` and `transform`. Never width, height, top, left, margin, padding.
 *      These are the only two CSS properties that skip layout and paint — GPU composited.
 *
 *   2. Subtle transforms. Scale from 0.97→1 (not 0.5→1 or 0→1).
 *      Users notice scale(0.5) as a "thing" — scale(0.97) is subconscious orientation.
 *
 *   3. Opacity is primary. The fade is what users perceive. The transform is the supporting actor.
 *      If you stripped the transform, the fade alone should still feel correct.
 *
 *   4. Translate values are small. 6–8px is all you need for "slide in from above."
 *      More than that and it becomes theatrical.
 *
 *   5. Keyframes define the animation shape. Duration and easing are set at the call site
 *      in styles.ts, not here — keeping keyframes reusable across different timing contexts.
 *
 * Keyframe naming convention:
 *   [direction][subject][In|Out]
 *   e.g. scalePopupIn, slideTooltipIn, fadeOverlayIn
 */

// ─── Fade ─────────────────────────────────────────────────────────────────────
// Pure opacity — for backdrops, overlays, non-spatial elements.
// No transform: these elements don't need spatial orientation.

export const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to:   { opacity: 1 },
});

export const fadeOut = stylex.keyframes({
  from: { opacity: 1 },
  to:   { opacity: 0 },
});

// ─── Scale (Popup) ────────────────────────────────────────────────────────────
// For Dialog, Popover, Command Palette.
// 0.97 scale (not 0.95 or lower) — subtle entrance that doesn't feel like a "zoom."
// The opacity fade is the dominant perceptual effect; the scale is subconscious.

export const scalePopupIn = stylex.keyframes({
  from: { opacity: 0, transform: 'scale(0.97)' },
  to:   { opacity: 1, transform: 'scale(1)' },
});

export const scalePopupOut = stylex.keyframes({
  from: { opacity: 1, transform: 'scale(1)' },
  to:   { opacity: 0, transform: 'scale(0.97)' },
});

// Legacy aliases — kept for backward compatibility during migration
export const scaleIn = scalePopupIn;
export const scaleOut = scalePopupOut;

// ─── Slide from top ───────────────────────────────────────────────────────────
// For dropdown menus anchored below their trigger (menu opens downward).
// Comes from slightly above (−6px) — natural for "falling into place."

export const slideFromTopIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(-6px)' },
  to:   { opacity: 1, transform: 'translateY(0)' },
});

export const slideFromTopOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateY(0)' },
  to:   { opacity: 0, transform: 'translateY(-6px)' },
});

// Legacy alias
export const slideInFromTop = slideFromTopIn;

// ─── Slide from bottom ────────────────────────────────────────────────────────
// For tooltips above trigger, menus that open upward, toasts at bottom.
// +6px upward travel.

export const slideFromBottomIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(6px)' },
  to:   { opacity: 1, transform: 'translateY(0)' },
});

export const slideFromBottomOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateY(0)' },
  to:   { opacity: 0, transform: 'translateY(6px)' },
});

// Legacy alias
export const slideInFromBottom = slideFromBottomIn;

// ─── Slide from left/right ────────────────────────────────────────────────────
// For side-anchored popovers, drawer slides, navigation transitions.

export const slideFromLeftIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateX(-8px)' },
  to:   { opacity: 1, transform: 'translateX(0)' },
});

export const slideFromLeftOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateX(0)' },
  to:   { opacity: 0, transform: 'translateX(-8px)' },
});

export const slideFromRightIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateX(8px)' },
  to:   { opacity: 1, transform: 'translateX(0)' },
});

export const slideFromRightOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateX(0)' },
  to:   { opacity: 0, transform: 'translateX(8px)' },
});

// Legacy aliases
export const slideInFromLeft  = slideFromLeftIn;
export const slideInFromRight = slideFromRightIn;

// ─── Tooltip ──────────────────────────────────────────────────────────────────
// Tooltips need a very subtle slide — they appear near the cursor and should feel
// like they "bloom" into place, not fly in from afar.
// 4px travel (smaller than menu slides) because tooltips are physically near their trigger.

export const tooltipSlideIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(4px) scale(0.98)' },
  to:   { opacity: 1, transform: 'translateY(0) scale(1)' },
});

export const tooltipSlideOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateY(0) scale(1)' },
  to:   { opacity: 0, transform: 'translateY(4px) scale(0.98)' },
});

// ─── Collapsible ─────────────────────────────────────────────────────────────
// Collapsible and Accordion content should feel like it "unfolds" vertically.
// We cannot animate height directly (layout thrash) — use a combination of
// opacity + subtle translateY to simulate expansion.
// The actual height change is handled by Base UI with CSS grid animation trick.

export const collapsibleContentIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(-4px)' },
  to:   { opacity: 1, transform: 'translateY(0)' },
});

export const collapsibleContentOut = stylex.keyframes({
  from: { opacity: 1, transform: 'translateY(0)' },
  to:   { opacity: 0, transform: 'translateY(-4px)' },
});

// ─── Utility ─────────────────────────────────────────────────────────────────

// Pulse — skeleton loaders, loading indicators.
// Only opacity — no transform, to prevent layout shifts on inline elements.
export const pulse = stylex.keyframes({
  '0%':   { opacity: 1 },
  '50%':  { opacity: 0.4 },
  '100%': { opacity: 1 },
});

// Spin — loading spinners. Transform: rotate is GPU-composited.
export const spin = stylex.keyframes({
  from: { transform: 'rotate(0deg)' },
  to:   { transform: 'rotate(360deg)' },
});
