import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { baseColorPalette } from './base-palette';

/**
 * Guards the appearance floor against drift from the source token files. Parses
 * the raw `.stylex.ts` source (defineVars can't be read for hex at runtime) and
 * asserts base-palette.ts mirrors every color token's light/dark value exactly,
 * plus the appearance-varying surface tokens. If a value or the token set in
 * colors.stylex.ts / surface.stylex.ts changes, this fails until the floor is
 * updated — otherwise the appearance toggle would leak the stale/OS value.
 */
function parseTokens(relPath: string): Record<string, { light: string; dark: string }> {
  const src = readFileSync(new URL(relPath, import.meta.url), 'utf-8');
  // Only the defineVars body — skip the `VarGroup<{ name: string }>` annotation.
  const body = src.slice(src.indexOf('defineVars({'));
  const out: Record<string, { light: string; dark: string }> = {};
  const re = /^\s*([a-zA-Z0-9]+):\s*(?:\{([^}]*)\}|'([^']*)')\s*,?\s*$/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    const [, name, objBody, singleVal] = m;
    if (singleVal != null) {
      out[name] = { light: singleVal, dark: singleVal };
      continue;
    }
    const def = objBody.match(/default:\s*'([^']*)'/);
    if (!def) continue;
    const dark = objBody.match(/\[DARK\]:\s*'([^']*)'/);
    out[name] = { light: def[1], dark: dark ? dark[1] : def[1] };
  }
  return out;
}

describe('baseColorPalette mirrors the source tokens', () => {
  const colorTokens = parseTokens('./colors.stylex.ts');
  const surfaceTokens = parseTokens('./surface.stylex.ts');

  it('covers every colors.stylex.ts token with matching light+dark values', () => {
    const expectedLight: Record<string, string> = {};
    const expectedDark: Record<string, string> = {};
    for (const [name, v] of Object.entries(colorTokens)) {
      expectedLight[`colors.${name}`] = v.light;
      expectedDark[`colors.${name}`] = v.dark;
    }
    const pick = (obj: Record<string, string>, prefix: string) =>
      Object.fromEntries(Object.entries(obj).filter(([k]) => k.startsWith(prefix)));

    expect(pick(baseColorPalette.light, 'colors.')).toEqual(expectedLight);
    expect(pick(baseColorPalette.dark, 'colors.')).toEqual(expectedDark);
  });

  it('covers exactly the appearance-varying surface tokens with matching values', () => {
    const expectedLight: Record<string, string> = {};
    const expectedDark: Record<string, string> = {};
    for (const [name, v] of Object.entries(surfaceTokens)) {
      if (v.light === v.dark) continue; // non-varying tokens can't leak — skip
      expectedLight[`surface.${name}`] = v.light;
      expectedDark[`surface.${name}`] = v.dark;
    }
    const pick = (obj: Record<string, string>) =>
      Object.fromEntries(Object.entries(obj).filter(([k]) => k.startsWith('surface.')));

    expect(pick(baseColorPalette.light)).toEqual(expectedLight);
    expect(pick(baseColorPalette.dark)).toEqual(expectedDark);
  });

  it('has identical keys in light and dark', () => {
    expect(Object.keys(baseColorPalette.light).sort()).toEqual(
      Object.keys(baseColorPalette.dark).sort(),
    );
  });
});
