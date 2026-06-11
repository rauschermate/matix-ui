import * as stylex from '@stylexjs/stylex';

/**
 * Matix UI motion tokens — Emil Kowalski principles applied.
 *
 * Easing philosophy:
 *   easingEnter  (ease-out-expo): Elements entering the screen decelerate into place.
 *                Fast start, slow end — feels natural and confident.
 *   easingExit   (ease-in):       Elements leaving accelerate away.
 *                Slow start, fast end — disappears quickly, doesn't linger.
 *   easingSpring (overshoot):     Subtle spring for buttons/interactive feedback.
 *                Only use for press-and-release, not overlay enter/exit.
 *   easingIOS    iOS drawer:      Matches native sheet/drawer physics.
 *
 * Duration philosophy:
 *   Asymmetric timing: exits are faster than enters (100ms vs 150ms).
 *   Users should wait for things to appear, not for things to disappear.
 *   Max 250ms for any UI animation. 300ms is the perceptual threshold for "slow".
 *
 *   durationInstant:   0ms  — imperceptible state changes (forced-colors, etc.)
 *   durationFast:    100ms  — exits, micro-interactions, hover states
 *   durationNormal:  150ms  — enters, popups, tooltips
 *   durationModerate: 200ms — dialogs, drawers with content
 *   durationSlow:    250ms  — large surface enters (full-screen, command palette)
 *   durationLazy:    500ms  — drawer/sheet animations (iOS-style, feels deliberate)
 */
export const motion: {
  durationInstant: string;
  durationFast: string;
  durationNormal: string;
  durationModerate: string;
  durationSlow: string;
  durationLazy: string;
  easingEnter: string;
  easingExit: string;
  easingDefault: string;
  easingSpring: string;
  easingIOS: string;
} = stylex.defineConsts({
  // Durations
  durationInstant: '0ms',
  durationFast: '100ms',
  durationNormal: '150ms',
  durationModerate: '200ms',
  durationSlow: '250ms',
  durationLazy: '500ms',

  // Easing curves
  // ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)
  // Emil Kowalski's primary recommendation for UI enters.
  // Fast initial movement that settles smoothly — feels snappy, not mechanical.
  easingEnter: 'cubic-bezier(0.16, 1, 0.3, 1)',

  // ease-in: cubic-bezier(0.4, 0, 1, 1)
  // For exits. Elements accelerate as they leave — never linger.
  easingExit: 'cubic-bezier(0.4, 0, 1, 1)',

  // ease-out (standard): cubic-bezier(0, 0, 0.2, 1)
  // For hover/focus transitions. Gentler than easingEnter, appropriate for persistent states.
  easingDefault: 'cubic-bezier(0, 0, 0.2, 1)',

  // Overshoot spring: cubic-bezier(0.34, 1.56, 0.64, 1)
  // Only for button press feedback, toggle switches, micro-interactions.
  // Never use for overlay enter/exit — overshoot on large surfaces is disorienting.
  easingSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',

  // iOS-style drawer: cubic-bezier(0.32, 0.72, 0, 1)
  // Matches native sheet animation physics. Use for Drawer and bottom-sheet components.
  easingIOS: 'cubic-bezier(0.32, 0.72, 0, 1)',
});
