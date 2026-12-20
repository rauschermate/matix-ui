import { describe, expect, it } from 'vitest';
import { paletteTheme } from './palette.styles';

describe('paletteTheme', () => {
  it('keeps the categorical slots by default', () => {
    expect(paletteTheme(undefined, 3)).toBeNull();
    expect(paletteTheme('categorical', 3)).toBeNull();
  });

  it('picks one sequential theme per series count', () => {
    const themes = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((n) => paletteTheme('sequential', n)));
    expect(themes.size).toBe(8);
    expect(themes.has(null)).toBe(false);
  });

  it('clamps counts outside 1…8', () => {
    expect(paletteTheme('sequential', 0)).toBe(paletteTheme('sequential', 1));
    expect(paletteTheme('sequential', 20)).toBe(paletteTheme('sequential', 8));
    expect(paletteTheme('sequential', Number.NaN)).toBe(paletteTheme('sequential', 1));
  });
});
