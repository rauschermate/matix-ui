import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ON_COLOR_THRESHOLD,
  DESTRUCTIVE_ACTIVE_PCT,
  DESTRUCTIVE_HOVER_PCT,
  PRIMARY_ACTIVE_PCT,
  PRIMARY_FILL_PCT,
  PRIMARY_HOVER_PCT,
  RAMP_THRESHOLD_DARK,
  RAMP_THRESHOLD_LIGHT,
  primaryStates,
  contrastText,
  mix,
  neutrals,
  neutralDeriveMap,
  oklabLightness,
  primaryDeriveMap,
  primaryScale,
} from './derive';

describe('mix', () => {
  it('interpolates in oklab, never oklch', () => {
    expect(mix('#ff0000', 88, '#ffffff')).toBe('color-mix(in oklab, #ff0000 88%, #ffffff)');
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

describe('primaryStates', () => {
  it('lightens a near-black seed even on light appearance', () => {
    expect(primaryStates('#18181b', false).hover).toContain('#ffffff');
  });
  it('darkens a mid seed on light appearance', () => {
    expect(primaryStates('#2563eb', false).hover).toContain('#000000');
  });
  it('lightens a mid seed on dark appearance', () => {
    expect(primaryStates('#3b82f6', true).hover).toContain('#ffffff');
  });
  it('darkens a near-white seed even on dark appearance', () => {
    expect(primaryStates('#fafafa', true).hover).toContain('#000000');
  });
  it('lightens seeds in the 0.25-0.35 band on light appearance', () => {
    // The band where the two halves used to disagree. #3b0764 (L 0.291) sits
    // inside it: the CSS has always lightened it, the old JS threshold of 0.25
    // darkened it. #3730a3 (L 0.398) is above the band and darkens either way.
    expect(primaryStates('#3b0764', false).hover).toContain('#ffffff');
    expect(primaryStates('#3730a3', false).hover).toContain('#000000');
  });
  it('fill, hover and active step down the ramp in order', () => {
    const s = primaryStates('#2563eb', false);
    expect(s.fill).toContain(`${PRIMARY_FILL_PCT}%`);
    expect(s.hover).toContain(`${PRIMARY_HOVER_PCT}%`);
    expect(s.active).toContain(`${PRIMARY_ACTIVE_PCT}%`);
    expect(PRIMARY_ACTIVE_PCT).toBeLessThan(PRIMARY_HOVER_PCT);
    expect(PRIMARY_HOVER_PCT).toBeLessThan(PRIMARY_FILL_PCT);
  });

  it('the fill is the scale step next to the seed, not the seed', () => {
    // 88/78/68 are the scale's own percentages for 600/700/800.
    const scale = primaryScale('#2563eb');
    expect(primaryStates('#2563eb', false).fill).toBe(scale['--mtx-primary-600']);
    expect(primaryStates('#2563eb', false).hover).toBe(scale['--mtx-primary-700']);
    expect(primaryStates('#2563eb', false).active).toBe(scale['--mtx-primary-800']);
  });

  it('flips direction rather than collapsing on a near-black seed', () => {
    // #0a0a0a has no room to darken, so the ramp runs the other way and the
    // states stay distinguishable instead of all converging on black.
    const s = primaryStates('#0a0a0a', false);
    for (const v of [s.fill, s.hover, s.active]) expect(v).toContain('#ffffff');
    expect(new Set([s.fill, s.hover, s.active]).size).toBe(3);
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
    expect(map['colors.primaryHover']('#2563eb', false)).toBe(
      primaryStates('#2563eb', false).hover,
    );
    expect(map['colors.onPrimary']('#2563eb', false)).toBe('var(--colors-fg-inverse, #fafafa)');
    expect(map['--mtx-primary-300']('#2563eb', false)).toBe(
      primaryScale('#2563eb')['--mtx-primary-300'],
    );
  });
});

describe('CSS / JS parity', () => {
  // Vitest runs from the repo root (single config, `packages/*/src/**` include).
  const cssSource = readFileSync(
    join(process.cwd(), 'packages/tokens/src/colors.stylex.ts'),
    'utf-8',
  );

  // The CSS on-color expressions inline their threshold, because `defineVars`
  // values have to be statically analyzable. These assertions are the only
  // thing stopping the two halves of one rule from drifting apart.
  it('on-color threshold matches the inlined CSS value', () => {
    const found = [
      ...cssSource.matchAll(/clamp\(0, \((0\.\d+) - l\) \* infinity, 1\) \* 0\.84\)/g),
    ].map((m) => Number(m[1]));
    expect(found.length).toBeGreaterThan(0);
    for (const t of found) expect(t).toBe(ON_COLOR_THRESHOLD);
  });

  /** A token's `defineVars` entry, split into its light and dark halves. */
  const branches = (token: string) => {
    const block = cssSource.match(new RegExp(`^  ${token}: \\{[\\s\\S]*?\\n  \\},$`, 'm'));
    expect(block, `no ${token} entry found`).not.toBeNull();
    const body = block![0];
    const darkAt = body.indexOf('[DARK]:');
    expect(darkAt, `${token} has no [DARK] branch`).toBeGreaterThan(0);
    const hcAt = body.indexOf('[HC]:');
    return { light: body.slice(0, darkAt), dark: body.slice(darkAt, hcAt > 0 ? hcAt : undefined) };
  };

  const RAMP_TOKENS = [
    'primary',
    'primaryHover',
    'primaryActive',
    'destructiveHover',
    'destructiveActive',
  ];
  const EXPECTED_PCT: Record<string, number> = {
    primary: PRIMARY_FILL_PCT,
    primaryHover: PRIMARY_HOVER_PCT,
    primaryActive: PRIMARY_ACTIVE_PCT,
    destructiveHover: DESTRUCTIVE_HOVER_PCT,
    destructiveActive: DESTRUCTIVE_ACTIVE_PCT,
  };

  it('hover/active ramp thresholds match the inlined CSS values', () => {
    const thresholds = (s: string) =>
      [...s.matchAll(/clamp\(0, \((0\.\d+) - l\) \* infinity, 1\) 0 h/g)].map((m) => Number(m[1]));
    for (const token of RAMP_TOKENS) {
      const { light, dark } = branches(token);
      expect(thresholds(light), `${token} light`).toEqual([RAMP_THRESHOLD_LIGHT]);
      expect(thresholds(dark), `${token} dark`).toEqual([RAMP_THRESHOLD_DARK]);
    }
  });

  it('hover/active percentages match the inlined CSS values', () => {
    const pcts = (s: string) => [...s.matchAll(/ (\d+)%,/g)].map((m) => Number(m[1]));
    for (const token of RAMP_TOKENS) {
      const want = EXPECTED_PCT[token];
      const { light, dark } = branches(token);
      expect(pcts(light), `${token} light`).toEqual([want]);
      expect(pcts(dark), `${token} dark`).toEqual([want]);
    }
  });

  // Every relative-color-syntax value needs a literal sibling, or an
  // unsupported browser resolves the custom property to `transparent`. The
  // fallback block must repeat [HC] too: StyleX emits @supports after
  // @media (forced-colors: active), so without it the fallback would override
  // the forced-colors keyword on browsers that take the fallback.
  it('guards every oklch(from …) value with a fallback block', () => {
    for (const token of [...RAMP_TOKENS, 'onPrimary', 'onDestructive']) {
      const block = cssSource.match(new RegExp(`^  ${token}: \\{[\\s\\S]*?\\n  \\},$`, 'm'));
      expect(block, `no ${token} entry`).not.toBeNull();
      const body = block![0];
      expect(body, `${token} uses oklch(from …)`).toContain('oklch(from ');
      const fallback = body.match(/\[NO_RCS\]: \{([^}]*)\}/);
      expect(fallback, `${token} has a [NO_RCS] fallback`).not.toBeNull();
      expect(fallback![1], `${token} fallback covers light`).toMatch(/default: '#[0-9a-f]{6}'/);
      expect(fallback![1], `${token} fallback covers dark`).toMatch(/\[DARK\]: '#[0-9a-f]{6}'/);
      expect(fallback![1], `${token} fallback repeats [HC]`).toContain('[HC]:');
      // The forced-colors keyword must match the one outside the block.
      const outerHc = body.match(/\n    \[HC\]: '([A-Za-z]+)'/);
      expect(fallback![1]).toContain(`[HC]: '${outerHc![1]}'`);
    }
  });

  it('keeps every CSS color-mix in oklab', () => {
    expect(cssSource).not.toContain('in oklch');
  });
});
