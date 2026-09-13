import { describe, expect, it } from 'vitest';
import * as barrel from './index.stylex';
import { seeds } from './seeds.stylex';
import { hooks } from './hooks.stylex';
import { colors } from './colors.stylex';

/**
 * `seeds` and `hooks` are public surface — the seed override is the documented
 * way to recolor a family, and themes authored as plain CSS need the hook names.
 * Both were reachable only through their subpath, so the barrel is the thing to
 * guard: StyleX resolves `createTheme` statically and an inexact import path
 * breaks it, which makes a missing re-export an awkward failure to diagnose.
 */
describe('token barrel', () => {
  it('re-exports every public token group', () => {
    expect(Object.keys(barrel).sort()).toEqual([
      'charts',
      'colors',
      'fontFamily',
      'fontSize',
      'fontWeight',
      'hooks',
      'letterSpacing',
      'lineHeight',
      'motion',
      'radii',
      'seeds',
      'shadows',
      'spacing',
      'surface',
      'zIndex',
    ]);
  });

  it('resolves to the same compiled vars as the subpath imports', () => {
    expect(barrel.seeds).toBe(seeds);
    expect(barrel.hooks).toBe(hooks);
    expect(barrel.colors).toBe(colors);
  });
});
