import * as stylex from '@stylexjs/stylex';
import { motion } from '@matix/tokens/motion.stylex';
import {
  fadeIn,
  fadeOut,
  scalePopupIn,
  scalePopupOut,
  slideFromTopIn,
  slideFromTopOut,
  slideFromBottomIn,
  slideFromBottomOut,
  tooltipSlideIn,
  tooltipSlideOut,
  collapsibleContentIn,
  collapsibleContentOut,
  pulse,
  spin,
} from './keyframes.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

/**
 * Matix UI animation style presets.
 *
 * Rules:
 *   1. Every animation must set `animationFillMode: 'both'` (not 'forwards' or 'backwards').
 *      'both' means the element holds the starting keyframe before play and the ending
 *      keyframe after. This prevents flicker on mount and unmount.
 *
 *   2. Asymmetric timing: enters use durationNormal (150ms), exits use durationFast (100ms).
 *      Users perceive fast exits as snappiness — slow exits as sluggishness.
 *
 *   3. Asymmetric easing: enters use easingEnter (ease-out-expo), exits use easingExit (ease-in).
 *      Entering elements decelerate into place. Exiting elements accelerate away.
 *
 *   4. prefers-reduced-motion: set duration to '0s', NOT '0ms'. Some browsers only
 *      honor the unitless value. The animation still runs (preserving fill-mode behavior)
 *      but is instantaneous. Do NOT remove the animationName — that would cause a
 *      visible flash as the element snaps without fill-mode protection.
 *
 *   5. Import keyframes directly, not as strings. StyleX compiles keyframe references
 *      into hashed @keyframes declarations. String literals like 'fadeIn' reference
 *      a global keyframe name that may not exist in the output CSS.
 */

// ─── Base Transitions ─────────────────────────────────────────────────────────
// For elements that change state (hover, focus, active) without mounting/unmounting.

export const animationStyles = stylex.create({
  /**
   * Standard hover/focus/active transition.
   * Properties: only what we animate in components — no layout properties.
   * Use on Button, Input, Card, Link, etc.
   */
  transition: {
    transitionProperty: 'background-color, color, border-color, opacity, box-shadow, transform',
    transitionDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  /**
   * Slower transition for elements that warrant more visual weight in their state change.
   * Use on large surfaces — Card selection, Panel expand, theme switch.
   */
  transitionSlow: {
    transitionProperty: 'background-color, color, border-color, opacity, box-shadow, transform',
    transitionDuration: {
      default:    motion.durationModerate,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  // ─── Utility Animations ────────────────────────────────────────────────────

  /**
   * Generic fade in. For non-spatial elements (status messages, banners, etc.)
   * where spatial orientation isn't needed.
   */
  fadeIn: {
    animationName: fadeIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  /**
   * Spin — loading spinner. Hardware-accelerated (transform: rotate).
   */
  spin: {
    animationName: spin,
    animationDuration: '700ms',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    animationFillMode: 'both',
  },

  /**
   * Pulse — skeleton loaders. Opacity oscillation only.
   */
  pulse: {
    animationName: pulse,
    animationDuration: '1.8s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    animationFillMode: 'both',
  },
});

// ─── Overlay Animation Presets ────────────────────────────────────────────────
// Used by Dialog, Popover, Tooltip, Menu, Collapsible, Accordion components.
// Import these in @matix/components — not in @matix/core internal code.

export const overlayAnimations = stylex.create({
  // ─── Backdrop ──────────────────────────────────────────────────────────────

  /**
   * overlayFadeIn — Dialog/Drawer backdrop (scrim) enter.
   * Pure opacity. The backdrop has no spatial relationship to trigger — no transform needed.
   * Slightly longer than content enter so content "lands on" the backdrop.
   */
  overlayFadeIn: {
    animationName: fadeIn,
    animationDuration: {
      default:    motion.durationModerate,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  /**
   * overlayFadeOut — Dialog/Drawer backdrop exit.
   * Slightly longer than content exit — backdrop lingers as content disappears.
   * This gives depth: content flies away first, then the room darkens.
   */
  overlayFadeOut: {
    animationName: fadeOut,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  // ─── Dialog / Popover Content ─────────────────────────────────────────────

  /**
   * popupScaleIn — Dialog and Popover content enter.
   * Scale 0.97→1 with opacity. The scale change is subtle — the fade is the hero.
   * ease-out-expo: fast start, settles gently. Feels like it "arrives" with confidence.
   */
  popupScaleIn: {
    animationName: scalePopupIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  /**
   * popupScaleOut — Dialog and Popover content exit.
   * Scale 1→0.97 with opacity. Shorter duration (100ms) — exits should be snappy.
   * ease-in: accelerates away. User doesn't wait for it to finish.
   */
  popupScaleOut: {
    animationName: scalePopupOut,
    animationDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  // ─── Tooltip ──────────────────────────────────────────────────────────────

  /**
   * tooltipSlideIn — Tooltip enter.
   * Combines subtle translateY(4px→0) with scale(0.98→1) and opacity.
   * 4px is smaller than menu slides — tooltip is visually small and near the cursor.
   * 150ms is appropriate; tooltip delay (≥300ms) means the animation only plays
   * when the user has clearly paused — they can absorb a slightly longer enter.
   */
  tooltipSlideIn: {
    animationName: tooltipSlideIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  /**
   * tooltipSlideOut — Tooltip exit.
   * Very fast (100ms). Tooltips should dismiss instantly — they're secondary info.
   * Slow tooltip dismissal is one of the most annoying UX patterns in existence.
   */
  tooltipSlideOut: {
    animationName: tooltipSlideOut,
    animationDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  // ─── Dropdown Menu ────────────────────────────────────────────────────────

  /**
   * menuSlideIn — Dropdown Menu enter (opens downward from trigger).
   * Slides from -6px above trigger position. Distance is small — menu appears
   * to "fall" from the trigger, not fly from off-screen.
   * 150ms enter, ease-out-expo.
   */
  menuSlideIn: {
    animationName: slideFromTopIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  /**
   * menuSlideOut — Dropdown Menu exit.
   * Slides back up to -6px. 100ms — fast enough that the user isn't waiting,
   * but the directional exit gives spatial continuity (it went back where it came from).
   */
  menuSlideOut: {
    animationName: slideFromTopOut,
    animationDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  /**
   * menuSlideUpIn — Menu that opens upward (trigger near bottom of viewport).
   */
  menuSlideUpIn: {
    animationName: slideFromBottomIn,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  menuSlideUpOut: {
    animationName: slideFromBottomOut,
    animationDuration: {
      default:    motion.durationFast,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },

  // ─── Collapsible / Accordion ──────────────────────────────────────────────

  /**
   * collapsibleExpand — Collapsible and Accordion content enter.
   *
   * Height animation is NOT done here — height is a layout property and
   * animating it causes layout thrash. Instead, Base UI uses the CSS grid trick:
   *   grid-template-rows: 0fr → 1fr
   * This is GPU-friendly on modern browsers.
   *
   * This style handles ONLY the opacity + translateY of the inner content,
   * giving the impression that content "unfolds" as it expands.
   * The content div inside the collapsible wrapper receives this animation.
   */
  collapsibleExpand: {
    animationName: collapsibleContentIn,
    animationDuration: {
      default:    motion.durationModerate,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  /**
   * collapsibleCollapse — Collapsible and Accordion content exit.
   * Slightly faster than expand — collapsing content should snap away.
   */
  collapsibleCollapse: {
    animationName: collapsibleContentOut,
    animationDuration: {
      default:    motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingExit,
    animationFillMode: 'both',
  },
});
