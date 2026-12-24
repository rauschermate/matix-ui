import { describe, expect, it } from 'vitest';
import { hooks } from './hooks.stylex';
import { swissTheme } from './themes/swiss';
import { modernTheme } from './themes/modern';
import { liquidGlassTheme } from './themes/liquid-glass';
import { skeuomorphicTheme } from './themes/skeuomorphic';
import { claymorphicTheme } from './themes/claymorphic';
import type { ThemeDefinition } from './themes/types';

/**
 * Guards the `--mtx-*` hook contract from both sides.
 *
 * Components read hooks exclusively through the `hooks` manifest (a typo'd
 * key there is a type error), so the remaining failure mode is a theme
 * setting a hook no component reads — a silently dead style. Every `--mtx-*`
 * key a theme's hooks map declares must exist in the manifest, unless it
 * belongs to a declared theme-internal namespace (variables a theme's own
 * hook values derive from, never read by components directly).
 */
const themes: ThemeDefinition[] = [
  swissTheme,
  modernTheme,
  liquidGlassTheme,
  skeuomorphicTheme,
  claymorphicTheme,
];

const INTERNAL_PREFIXES = ['--mtx-skeu-', '--mtx-mod-', '--mtx-glass-'];

const manifest = new Set<string>(Object.values(hooks as unknown as Record<string, string>));

describe('hook manifest', () => {
  it('contains only well-formed, unique --mtx-* names', () => {
    const values = Object.values(hooks as unknown as Record<string, string>);
    expect(values.length).toBe(manifest.size);
    for (const name of values) {
      expect(name).toMatch(/^--mtx-[a-z0-9]+(?:-[a-z0-9]+)+$/);
    }
  });

  for (const theme of themes) {
    if (!theme.hooks) continue;
    it(`${theme.id}: every --mtx-* hook it sets is read by a component`, () => {
      const keys = [
        ...Object.keys(theme.hooks?.base ?? {}),
        ...Object.keys(theme.hooks?.dark ?? {}),
      ];
      const unknown = keys.filter(
        (k) =>
          k.startsWith('--mtx-') &&
          !manifest.has(k) &&
          !INTERNAL_PREFIXES.some((p) => k.startsWith(p)),
      );
      expect(unknown).toEqual([]);
    });
  }
});
