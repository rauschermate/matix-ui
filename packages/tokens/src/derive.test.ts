import { describe, expect, it } from 'vitest';
import {
  accentStates,
  contrastText,
  mix,
  neutrals,
  neutralDeriveMap,
  oklabLightness,
  primaryDeriveMap,
  primaryScale,
} from './derive';

describe('mix', () => {
  it('emits oklch shorter-hue color-mix', () => {
    expect(mix('#ff0000', 88, '#ffffff')).toBe(
      'color-mix(in oklch shorter hue, #ff0000 88%, #ffffff)',
    );
  });
});

describe('oklabLightness', () => {
  it('spans black to white', () => {
    expect(oklabLightness('#000000')).toBeCloseTo(0, 2);
    expect(oklabLightness('#ffffff')).toBeCloseTo(1, 2);
    expect(oklabLightness('#71717a')).toBeGreaterThan(0.5);
    expect(oklabLightness('#71717a')).toBeLessThan(0.62);
  });
  it('expands #rgb shorthand', () => {
    expect(oklabLightness('#fff')).toBeCloseTo(1, 2);
  });
  it('falls back to mid for non-hex input', () => {
    expect(oklabLightness('tomato')).toBe(0.5);
    expect(oklabLightness('oklch(0.7 0.1 250)')).toBe(0.5);
  });
});

describe('accentStates', () => {
  it('lightens a near-black seed even on light appearance', () => {
    expect(accentStates('#18181b', false).hover).toContain('#ffffff');
  });
  it('darkens a mid seed on light appearance', () => {
    expect(accentStates('#2563eb', false).hover).toContain('#000000');
  });
  it('lightens a mid seed on dark appearance', () => {
    expect(accentStates('#3b82f6', true).hover).toContain('#ffffff');
  });
  it('darkens a near-white seed even on dark appearance', () => {
    expect(accentStates('#fafafa', true).hover).toContain('#000000');
  });
});

describe('contrastText', () => {
  it('uses the light foreground on a dark fill', () => {
    expect(contrastText('#18181b', false)).toBe('var(--colors-fg-inverse, #fafafa)');
    expect(contrastText('#18181b', true)).toBe('var(--colors-fg-base, #fafafa)');
  });
  it('uses the dark foreground on a light fill', () => {
    expect(contrastText('#fafafa', false)).toBe('var(--colors-fg-base, #09090b)');
    expect(contrastText('#fafafa', true)).toBe('var(--colors-fg-inverse, #09090b)');
  });
  it('flips to dark text on fills too light for white text', () => {
    // Tailwind green-500 — white text on it fails AA
    expect(contrastText('#22c55e', false)).toBe('var(--colors-fg-base, #09090b)');
  });
});

describe('primaryScale', () => {
  const scale = primaryScale('#2563eb');
  it('emits all 11 steps as --mtx-primary-* custom properties', () => {
    expect(Object.keys(scale)).toHaveLength(11);
    expect(Object.keys(scale)[0]).toBe('--mtx-primary-50');
    expect(Object.keys(scale)[10]).toBe('--mtx-primary-950');
  });
  it('keeps the seed at 500 and mixes outward', () => {
    expect(scale['--mtx-primary-500']).toBe('#2563eb');
    expect(scale['--mtx-primary-50']).toContain('#ffffff');
    expect(scale['--mtx-primary-950']).toContain('#000000');
  });
});

describe('neutrals', () => {
  it('covers the full neutral ramp including surface', () => {
    const light = neutrals('#71717a', false);
    const dark = neutrals('#71717a', true);
    expect(Object.keys(light)).toEqual(Object.keys(dark));
    expect(Object.keys(light)).toHaveLength(14);
    expect(light['surface.bg']).toBe(light['colors.bgBase']);
  });
  it('anchors backgrounds to white on light, black on dark', () => {
    expect(neutrals('#71717a', false)['colors.bgBase']).toContain('#ffffff');
    expect(neutrals('#71717a', true)['colors.bgBase']).toContain('#000000');
  });
});

describe('derive maps', () => {
  it('neutralDeriveMap functions match neutrals() output', () => {
    const map = neutralDeriveMap();
    expect(map['colors.fgMuted']('#8a6d5c', false)).toBe('#8a6d5c');
    expect(map['colors.bgBase']('#8a6d5c', true)).toBe(neutrals('#8a6d5c', true)['colors.bgBase']);
  });
  it('primaryDeriveMap derives states, on-color, and scale', () => {
    const map = primaryDeriveMap();
    expect(map['colors.accentHover']('#2563eb', false)).toBe(accentStates('#2563eb', false).hover);
    expect(map['colors.onAccent']('#2563eb', false)).toBe('var(--colors-fg-inverse, #fafafa)');
    expect(map['--mtx-primary-300']('#2563eb', false)).toBe(
      primaryScale('#2563eb')['--mtx-primary-300'],
    );
  });
});
