import { describe, expect, it } from 'vitest';
import { baseColorPalette } from './base-palette';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('control boundary contrast (WCAG 1.4.11)', () => {
  for (const mode of ['light', 'dark'] as const) {
    const palette = baseColorPalette[mode];
    for (const background of ['colors.bgBase', 'colors.bgSubtle', 'surface.bg']) {
      it(`borderStrong reaches 3:1 on ${background} in ${mode}`, () => {
        expect(
          contrast(palette['colors.borderStrong'], palette[background]),
        ).toBeGreaterThanOrEqual(3);
      });
    }

    it(`the Switch thumb reaches 3:1 on the off track in ${mode}`, () => {
      expect(
        contrast(palette['colors.bgBase'], palette['colors.borderStrong']),
      ).toBeGreaterThanOrEqual(3);
    });
  }
});
