import { describe, expect, it } from 'vitest';
import { liquidGlassTheme as theme } from './themes/liquid-glass';

/**
 * Text on a glass sheet must stay legible over any photo. The worst backdrop
 * is black behind the light sheet and white behind the dark sheet: blur and
 * saturation cannot make a pixel darker than black or lighter than white.
 */

type Rgba = [number, number, number, number];
type Mode = 'light' | 'dark';

const MODES: Mode[] = ['light', 'dark'];
const BACKDROP: Record<Mode, Rgba> = { light: [0, 0, 0, 1], dark: [255, 255, 255, 1] };

function parse(value: string): Rgba {
  const hex = value.match(/^#([0-9a-f]{6})$/i)?.[1];
  if (hex) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).concat(1) as Rgba;
  const rgba = value.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/);
  if (rgba) return rgba.slice(1).map(Number) as Rgba;
  const mix = value.match(/^color-mix\(in srgb, (\S+) ([\d.]+)%, (\S+)\)$/);
  if (mix) {
    const [a, b] = [parse(mix[1]), parse(mix[3])];
    const share = Number(mix[2]) / 100;
    return a.map((v, i) => v * share + b[i] * (1 - share)) as Rgba;
  }
  throw new Error(`Cannot parse the color ${value}`);
}

const over = (top: Rgba, below: Rgba): Rgba =>
  [0, 1, 2].map((i) => top[i] * top[3] + below[i] * (1 - top[3])).concat(1) as Rgba;

function luminance(color: Rgba): number {
  const [r, g, b] = color.slice(0, 3).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgba, b: Rgba): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

const hook = (mode: Mode, name: string, from = theme.hooks!): string =>
  (mode === 'dark' ? from.dark?.[name] : undefined) ?? from.base[name];

/** The primary color as text, for the tint of a preset. */
const primaryText = (mode: Mode, tint: string) =>
  parse(hook(mode, '--mtx-primary-text').replace('var(--mtx-glass-tint)', tint));

const variants: [string, Record<Mode, Record<string, string>>][] = [
  ['the theme', { light: {}, dark: {} }],
  ...Object.entries(theme.presets!).map(([id, preset]): (typeof variants)[number] => [
    `the ${id} preset`,
    preset,
  ]),
];

describe('Liquid Glass contrast over the worst backdrop', () => {
  for (const [name, overrides] of variants) {
    for (const mode of MODES) {
      const tokens = { ...theme.tokens[mode], ...overrides[mode] };
      const sheet = over(parse(tokens['surface.bg']), BACKDROP[mode]);
      const field = parse(hook(mode, '--mtx-field-bg'));

      it(`${name}, ${mode}: text on a sheet and on a field has 4.5:1`, () => {
        for (const text of ['colors.fgBase', 'colors.fgMuted']) {
          const color = parse(tokens[text]);
          expect(contrast(color, sheet), `${text} on the sheet`).toBeGreaterThanOrEqual(4.5);
          expect(
            contrast(color, over(field, BACKDROP[mode])),
            `${text} on a field on the page`,
          ).toBeGreaterThanOrEqual(4.5);
          expect(
            contrast(color, over(field, sheet)),
            `${text} on a field on the sheet`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      });

      it(`${name}, ${mode}: a selected option has 4.5:1`, () => {
        const color = primaryText(mode, tokens['colors.primary']);
        expect(contrast(color, sheet), 'on the sheet').toBeGreaterThanOrEqual(4.5);
        const highlight = parse(tokens['colors.bgSubtle']);
        expect(contrast(color, highlight), 'on the highlight').toBeGreaterThanOrEqual(4.5);
      });

      it(`${name}, ${mode}: tinted fills are legible and stand out from the sheet`, () => {
        const mix = (value: string) =>
          parse(
            value
              .replace('var(--mtx-glass-tint)', tokens['colors.primary'])
              .replace('var(--mtx-glass-sheet)', hook(mode, '--mtx-glass-sheet')),
          );
        const pressed = mix(hook(mode, '--mtx-toggle-pressed-bg'));
        expect(contrast(parse(tokens['colors.fgBase']), pressed)).toBeGreaterThanOrEqual(4.5);
        const border = primaryText(mode, tokens['colors.primary']);
        expect(contrast(border, sheet), 'pressed border').toBeGreaterThanOrEqual(3);
        if (mode === 'light') return;
        for (const state of ['', '-hover', '-active']) {
          const fill = mix(hook(mode, `--mtx-btn-soft-bg${state}`));
          const text = parse(hook(mode, '--mtx-btn-soft-color'));
          expect(contrast(text, fill), `soft${state}`).toBeGreaterThanOrEqual(4.5);
        }
        const soft = mix(hook(mode, '--mtx-btn-soft-bg'));
        const solidSheet = parse(hook(mode, '--mtx-glass-sheet'));
        expect(contrast(soft, solidSheet), 'soft on the sheet').toBeGreaterThanOrEqual(1.3);
      });

      it(`${name}, ${mode}: tracks stand out and an inactive pill tab has 4.5:1`, () => {
        const ink = parse(hook(mode, '--mtx-progress-bg'));
        expect(contrast(over(ink, sheet), sheet), 'track').toBeGreaterThanOrEqual(1.15);

        const fill = hook(mode, '--mtx-tabs-pill-list-image').match(/rgba\([^)]*\)/)![0];
        const trough = over(parse(fill), over(parse(tokens['surface.bgSubtle']), sheet));
        expect(
          contrast(parse(tokens['colors.fgMuted']), trough),
          'inactive tab',
        ).toBeGreaterThanOrEqual(4.5);
      });

      it(`${name}, ${mode}: an unchecked control has a 3:1 boundary`, () => {
        // Checkbox and Radio paint bgBase under the border.
        const border = over(
          parse(hook(mode, '--mtx-check-border-color')),
          parse(tokens['colors.bgBase']),
        );
        expect(contrast(border, sheet)).toBeGreaterThanOrEqual(3);
      });
    }
  }
});

describe('Liquid Glass accessibility adjustments', () => {
  for (const mode of MODES) {
    for (const key of ['reducedTransparency', 'moreContrast'] as const) {
      const { tokens, hooks } = theme[key]!;

      it(`${key}, ${mode}: surfaces and fields are solid`, () => {
        expect(parse(tokens[mode]['surface.bg'])[3]).toBe(1);
        expect(parse(tokens[mode]['surface.bgSubtle'])[3]).toBe(1);
        expect(parse(hook(mode, '--mtx-field-bg', hooks))[3]).toBe(1);
        expect(tokens[mode]['surface.blur']).toBe('none');
      });

      it(`${key}, ${mode}: no hook keeps a backdrop filter`, () => {
        const filters = Object.keys(theme.hooks!.base).filter((name) => /backdrop/.test(name));
        const resolve = (name: string): string => {
          const value = hook(mode, name, hooks) ?? hook(mode, name);
          const reference = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
          return reference ? resolve(reference) : value;
        };
        for (const name of filters) {
          expect(resolve(name), name).toBe('none');
        }
      });
    }

    it(`${mode}: Progress and Skeleton have the ink of the Slider track`, () => {
      for (const from of [theme.hooks!, theme.moreContrast!.hooks]) {
        const slider = hook(mode, '--mtx-slider-track-bg', from);
        expect(hook(mode, '--mtx-progress-bg', from)).toBe(slider);
        expect(hook(mode, '--mtx-skeleton-bg', from)).toBe(slider);
      }
    });

    it(`moreContrast, ${mode}: text has 7:1, solid buttons 4.5:1, borders 3:1`, () => {
      const { tokens, hooks } = theme.moreContrast!;
      const values = { ...theme.tokens[mode], ...tokens[mode] };
      const sheet = parse(values['surface.bg']);
      expect(contrast(parse(values['colors.fgMuted']), sheet)).toBeGreaterThanOrEqual(7);

      const onPrimary = parse(values['colors.onPrimary']);
      expect(hook(mode, '--mtx-btn-solid-image', hooks)).toBe('none');
      for (const state of ['colors.primary', 'colors.primaryHover', 'colors.primaryActive']) {
        expect(contrast(onPrimary, parse(values[state])), state).toBeGreaterThanOrEqual(4.5);
      }

      expect(hook(mode, '--mtx-glass-tint', hooks)).toBe(values['colors.primary']);
      expect(
        contrast(primaryText(mode, values['colors.primary']), parse(values['colors.bgSubtle'])),
      ).toBeGreaterThanOrEqual(4.5);

      for (const border of ['colors.border', 'surface.borderColor']) {
        expect(contrast(over(parse(values[border]), sheet), sheet), border).toBeGreaterThanOrEqual(
          3,
        );
      }
    });
  }
});
