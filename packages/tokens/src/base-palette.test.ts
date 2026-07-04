import { describe, it, expect } from 'vitest';
import { colors } from './colors.stylex';
import { baseColorPalette } from './base-palette';

// Guards against drift: if a color token is added to (or removed from)
// colors.stylex.ts, the appearance floor in base-palette.ts must be updated to
// match, or the appearance toggle would leak the OS value for the new token.
describe('baseColorPalette', () => {
  const colorKeys = (obj: Record<string, string>) =>
    Object.keys(obj)
      .filter((k) => k.startsWith('colors.'))
      .sort();

  it('covers exactly the colors.stylex.ts token set (light)', () => {
    const expected = Object.keys(colors)
      .filter((name) => !name.startsWith('__')) // drop StyleX internals (__varGroupHash__)
      .map((name) => `colors.${name}`)
      .sort();
    expect(colorKeys(baseColorPalette.light)).toEqual(expected);
  });

  it('has identical keys in light and dark', () => {
    expect(Object.keys(baseColorPalette.light).sort()).toEqual(
      Object.keys(baseColorPalette.dark).sort(),
    );
  });
});
