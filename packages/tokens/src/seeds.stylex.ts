import * as stylex from '@stylexjs/stylex';
import type { VarGroup } from '@stylexjs/stylex';

const DARK = '@media (prefers-color-scheme: dark)';

/**
 * Seed colors — the single source each color family derives from.
 *
 * The contract: a theme restyles a family by overriding ONE seed, and every
 * derived token (hover/active states, tinted backgrounds, on-colors) follows
 * through the `color-mix(in oklab, …)` expressions in `colors.stylex.ts`,
 * evaluated by the browser at paint time.
 *
 * Mix in `oklab`, never `oklch`. OKLCH interpolates the hue channel, so any
 * anchor that is not perfectly neutral drags the seed's hue toward its own —
 * mixing a lime seed into zinc-950 (chroma 0.004, hue 286°) lands on teal.
 * OKLab scales the a/b pair instead, which preserves hue exactly.
 *
 * Seeds carry no forced-colors values — under forced-colors the derived
 * tokens in `colors.stylex.ts` override to system keywords wholesale, so the
 * seeds never reach the screen there.
 *
 * Derivation direction is encoded per appearance in the consuming mix
 * expressions (lighter tints on light, deeper shades on dark), which is why
 * seeds themselves still flip on the OS media query.
 */
export const seeds: VarGroup<{
  primary: string;
  destructive: string;
  success: string;
  warning: string;
  info: string;
}> = stylex.defineVars({
  primary: { default: '#18181b', [DARK]: '#fafafa' },
  destructive: { default: '#c41c1c', [DARK]: '#f87171' },
  success: { default: '#166534', [DARK]: '#4ade80' },
  warning: { default: '#92400e', [DARK]: '#fbbf24' },
  info: { default: '#1e40af', [DARK]: '#60a5fa' },
});
