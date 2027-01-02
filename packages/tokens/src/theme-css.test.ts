import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { modernTheme } from './themes/modern';
import { liquidGlassTheme } from './themes/liquid-glass';
import { skeuomorphicTheme } from './themes/skeuomorphic';
import { claymorphicTheme } from './themes/claymorphic';

const themes = [modernTheme, liquidGlassTheme, skeuomorphicTheme, claymorphicTheme];

function declarations(root: postcss.Root, selector: string, media: string | null) {
  const out = new Map<string, string>();
  root.walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return;
    const queries: string[] = [];
    for (let node = rule.parent; node?.type === 'atrule'; node = node.parent as typeof node) {
      queries.unshift((node as postcss.AtRule).params);
    }
    if ((queries.join(' > ') || null) !== media) return;
    rule.walkDecls((decl) => {
      out.set(decl.prop, decl.value.replace(/\s+/g, ' '));
    });
  });
  return out;
}

const ADJUSTMENT_MEDIA = {
  reducedTransparency:
    '(prefers-reduced-transparency: reduce) and (not (prefers-contrast: more)) and (forced-colors: none)',
  moreContrast: '(prefers-contrast: more) and (forced-colors: none)',
};

const pick = (decls: Map<string, string>, keys: string[]) =>
  new Map(keys.map((key) => [key, decls.get(key)]));

describe('theme hook stylesheets', () => {
  for (const theme of themes) {
    const root = postcss.parse(readFileSync(join(__dirname, 'themes', `${theme.id}.css`), 'utf-8'));
    const t = `[data-theme='${theme.id}']`;
    const darkKeys = Object.keys(theme.hooks?.dark ?? {}).sort();
    const base = declarations(root, t, null);
    const osDark = declarations(root, t, '(prefers-color-scheme: dark)');

    it(`${theme.id}: dark hooks follow the OS`, () => {
      expect(darkKeys.length).toBeGreaterThan(0);
      expect([...osDark.keys()].sort()).toEqual(darkKeys);
    });

    for (const marker of ['.dark', "[data-appearance='dark']"]) {
      for (const selector of [`${marker} ${t}`, `${marker}${t}`]) {
        it(`${theme.id}: \`${selector}\` forces the dark hooks`, () => {
          expect(declarations(root, selector, null)).toEqual(osDark);
        });
      }
    }

    for (const marker of ['.light', "[data-appearance='light']"]) {
      for (const selector of [`${marker} ${t}`, `${marker}${t}`]) {
        it(`${theme.id}: \`${selector}\` restores the light hooks`, () => {
          expect(declarations(root, selector, null)).toEqual(pick(base, darkKeys));
        });
      }
    }

    for (const key of ['reducedTransparency', 'moreContrast'] as const) {
      const adjustment = theme[key];
      if (!adjustment) continue;
      const media = ADJUSTMENT_MEDIA[key];

      it(`${theme.id}: ${key} follows the OS and each appearance marker`, () => {
        const light = declarations(root, t, media);
        const dark = declarations(root, t, `${media} > (prefers-color-scheme: dark)`);
        expect([...light.keys()].sort()).toEqual(
          [
            ...new Set([
              ...Object.keys(adjustment.hooks.base),
              ...Object.keys(adjustment.hooks.dark ?? {}),
            ]),
          ].sort(),
        );
        // A marker rule outside the query outranks the bare rule inside it, so
        // each hook with a dark value anywhere needs a marker rule here too.
        const marked = [...light.keys()].filter(
          (hook) => darkKeys.includes(hook) || hook in (adjustment.hooks.dark ?? {}),
        );
        expect([...dark.keys()].sort()).toEqual(marked.sort());
        for (const attr of ['.X', "[data-appearance='X']"]) {
          for (const gap of [' ', '']) {
            const at = (mode: string) =>
              declarations(root, `${attr.replace('X', mode)}${gap}${t}`, media);
            expect(at('dark')).toEqual(dark);
            expect(at('light')).toEqual(pick(light, marked));
          }
        }
      });
    }
  }
});

describe('generated token themes', () => {
  // A theme class outranks the base `:root` rules, so every overridden color
  // token must repeat the forced-colors keyword or forced colors loses it.
  const forced = new Set<string>();
  for (const group of ['colors', 'surface', 'charts']) {
    const src = readFileSync(join(__dirname, `${group}.stylex.ts`), 'utf-8');
    const body = src.slice(src.indexOf('defineVars({'));
    const entries = body.matchAll(/^ {2}(\w+): ([\s\S]*?)(?=\n {2}\w+: |\n\}\);)/gm);
    for (const [, prop, chunk] of entries)
      if (chunk.includes('[HC]')) forced.add(`${group}.${prop}`);
  }

  for (const id of ['swiss', 'modern', 'liquid-glass', 'skeuomorphic', 'claymorphic']) {
    it(`${id} keeps the forced-colors branch`, () => {
      const src = readFileSync(join(__dirname, 'themes', `${id}.theme.ts`), 'utf-8');
      const blocks = src.matchAll(/createTheme\((colors|surface|charts), \{\n([\s\S]*?)\n\}\);/g);
      let checked = 0;
      for (const [, group, body] of blocks) {
        for (const [, prop, value] of body.matchAll(/^ {2}'?(\w+)'?: (.*),$/gm)) {
          if (!forced.has(`${group}.${prop}`)) continue;
          expect(value, `${group}.${prop}`).toContain('[HC]');
          checked++;
        }
      }
      expect(checked).toBeGreaterThan(0);
    });
  }
});
