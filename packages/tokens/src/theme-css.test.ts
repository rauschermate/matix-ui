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
    const parent = rule.parent?.type === 'atrule' ? (rule.parent as postcss.AtRule) : null;
    if ((parent?.params ?? null) !== media) return;
    rule.walkDecls((decl) => {
      out.set(decl.prop, decl.value.replace(/\s+/g, ' '));
    });
  });
  return out;
}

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
