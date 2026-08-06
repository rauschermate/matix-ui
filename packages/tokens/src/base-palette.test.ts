import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { baseColorPalette } from './base-palette';
import { seeds } from './seeds.stylex';

/**
 * Guards the appearance floor against drift from the source token files. Parses
 * the raw `.stylex.ts` source (defineVars can't be read for hex at runtime) and
 * asserts base-palette.ts mirrors every color token's light/dark value exactly,
 * plus the appearance-varying surface tokens. If a value or the token set in
 * colors.stylex.ts / surface.stylex.ts changes, this fails until the floor is
 * updated — otherwise the appearance toggle would leak the stale/OS value.
 *
 * Values may be template literals over the seed vars (`${seeds.accent}` in
 * source). The floor builds its values from the same templates, so parsed
 * source values are normalized by substituting each `${seeds.<name>}` with the
 * compiled var reference before comparing.
 */
function parseTokens(relPath: string): Record<string, { light: string; dark: string }> {
  const src = readFileSync(new URL(relPath, import.meta.url), 'utf-8');
  // Only the defineVars body — skip the `VarGroup<{ name: string }>` annotation.
  const body = src.slice(src.indexOf('defineVars({'));
  const out: Record<string, { light: string; dark: string }> = {};

  const normalize = (v: string) =>
    v.replace(/\$\{seeds\.([a-zA-Z0-9]+)\}/g, (_m, name: string) =>
      String((seeds as unknown as Record<string, string>)[name]),
    );
  const pick = (m: RegExpMatchArray | null) => {
    if (!m) return null;
    const raw = m[1] ?? m[2];
    return raw == null ? null : normalize(raw);
  };

  // Entries start at two-space indent. A chunk runs to the next entry or the
  // closing `});` — values never contain a newline followed by an entry key.
  // String literals may be '…' or `…`; only the latter can contain `${…}`.
  const entryRe = /^ {2}([a-zA-Z0-9]+): ([\s\S]*?)(?=\n {2}[a-zA-Z0-9]+: |\n\}\);)/gm;
  let m: RegExpExecArray | null;
  while ((m = entryRe.exec(body)) !== null) {
    const [, name, chunk] = m;
    if (chunk.trimStart().startsWith('{')) {
      const light = pick(chunk.match(/default:\s*(?:'([^']*)'|`([^`]*)`)/));
      if (light == null) continue;
      const dark = pick(chunk.match(/\[DARK\]:\s*(?:'([^']*)'|`([^`]*)`)/));
      out[name] = { light, dark: dark ?? light };
    } else {
      const single = pick(chunk.trim().match(/^(?:'([^']*)'|`([^`]*)`)/));
      if (single != null) out[name] = { light: single, dark: single };
    }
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
