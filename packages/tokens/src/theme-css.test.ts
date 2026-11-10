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
