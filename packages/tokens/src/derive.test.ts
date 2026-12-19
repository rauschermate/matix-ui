import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  toHex,
  ON_COLOR_THRESHOLD,
  DESTRUCTIVE_ACTIVE_PCT,
  DESTRUCTIVE_HOVER_PCT,
  PRIMARY_ACTIVE_PCT,
  PRIMARY_FILL_PCT,
  PRIMARY_HOVER_PCT,
  SCALE_STEPS,
  primarySteps,
  scaleAnchor,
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
});

describe('scaleAnchor', () => {
  it('anchors a mid-tone pick at 500', () => {
    for (const hex of ['#2563eb', '#16a34a', '#ea580c', '#e11d48', '#71717a']) {
      expect(scaleAnchor(hex), hex).toBe(500);
    }
  });
  it('anchors a near-black pick at 950', () => {
    for (const hex of ['#18181b', '#0a0a0a', '#000000', '#1a0033']) {
      expect(scaleAnchor(hex), hex).toBe(950);
    }
  });
  it('anchors a near-white pick at 50', () => {
    for (const hex of ['#fafafa', '#ffffff', '#f5f5f5']) {
      expect(scaleAnchor(hex), hex).toBe(50);
    }
  });
  it('treats a vivid pale colour as mid, not near-white', () => {
    // Yellow sits at L ~0.90 but is nowhere near neutral, so chroma gates it.
    expect(scaleAnchor('#fde047')).toBe(500);
    expect(scaleAnchor('#a3e635')).toBe(500);
  });
});

describe('primarySteps', () => {
  it('uses 600/700/800 in light and 400/300/200 in dark for a mid pick', () => {
    expect(primarySteps('#2563eb', false)).toEqual({ fill: 600, hover: 700, active: 800 });
    expect(primarySteps('#2563eb', true)).toEqual({ fill: 400, hover: 300, active: 200 });
  });
  it('uses the ramp ends for a pinned pick', () => {
    expect(primarySteps('#18181b', false)).toEqual({ fill: 950, hover: 900, active: 800 });
    expect(primarySteps('#18181b', true)).toEqual({ fill: 50, hover: 100, active: 200 });
  });
});

describe('primaryScale spread', () => {
  const L = (hex: string) => oklabLightness(hex);
  // Resolve a color-mix expression the same way the browser would: OKLab is
  // linear, so the mix is a straight interpolation of the two lightnesses.
  const stepL = (expr: string, seed: string) => {
    const m = /color-mix\(in oklab, \S+ (\d+)%, (#\w+)\)/.exec(expr);
    if (!m) return L(seed);
    const p = Number(m[1]) / 100;
    return p * L(seed) + (1 - p) * L(m[2]);
  };

  it.each([['#18181b'], ['#fafafa'], ['#2563eb'], ['#1a0033']])(
    'spreads every step for %s',
    (seed) => {
      const scale = primaryScale(seed);
      const ls = SCALE_STEPS.map((n) => stepL(scale[`--mtx-primary-${n}`], seed));
      // Monotonic light to dark, and no two neighbours visually identical.
      for (let i = 1; i < ls.length; i++) {
        expect(ls[i], `${seed} step ${SCALE_STEPS[i]}`).toBeLessThan(ls[i - 1]);
        expect(ls[i - 1] - ls[i], `${seed} gap at ${SCALE_STEPS[i]}`).toBeGreaterThan(0.02);
      }
      // The ramp reaches both ends rather than bunching at one.
      expect(ls[0]).toBeGreaterThan(0.9);
      expect(ls[ls.length - 1]).toBeLessThan(0.3);
    },
  );

  it('keeps the picked colour exactly, at whichever step it anchors', () => {
    for (const seed of ['#2563eb', '#18181b', '#fafafa']) {
      const scale = primaryScale(seed);
      expect(scale[`--mtx-primary-${scaleAnchor(seed)}`]).toBe(seed);
    }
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
  it('reads the lightness of a ramp step, not a placeholder', () => {
    // Dark appearance lifts the fill toward white, to L ≈ 0.79 for green-500.
    const fill = primaryStates('#22c55e', true).fill;
    expect(fill).toMatch(/^color-mix\(/);
    expect(oklabLightness(fill)).toBeGreaterThan(0.75);
    expect(contrastText(fill, true)).toBe('var(--colors-fg-inverse, #09090b)');
  });
  it('falls back when a mix endpoint is not a hex colour', () => {
    expect(oklabLightness('color-mix(in oklab, var(--x) 76%, #ffffff)')).toBe(0.5);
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

describe('toHex', () => {
  it('round-trips a hex color', () => {
    expect(toHex('#3b82f6')).toBe('#3b82f6');
    expect(toHex('#fff')).toBe('#ffffff');
  });

  it('resolves a mix of two hex colors', () => {
    expect(toHex(mix('#000000', 50, '#ffffff'))).toBe(toHex(mix('#ffffff', 50, '#000000')));
    expect(toHex(mix('#3b82f6', 100, '#000000'))).toBe('#3b82f6');
  });

  it('returns null for colors it cannot parse', () => {
    expect(toHex('var(--x)')).toBeNull();
    expect(toHex('oklch(0.5 0.1 200)')).toBeNull();
  });
});
