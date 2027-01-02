import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { baseColorPalette } from './base-palette';
import { charts } from './charts.stylex';
import { colors } from './colors.stylex';
import { hooks } from './hooks.stylex';
import { seeds } from './seeds.stylex';
import { shadows } from './shadows.stylex';
import { surface } from './surface.stylex';
import { liquidGlassTheme } from './themes/liquid-glass';

const css = readFileSync(join(__dirname, 'appearance.css'), 'utf-8');
const root = postcss.parse(css);

function declarations(firstSelector: string, insideSupports = false): Map<string, string> {
  const out = new Map<string, string>();
  root.walkRules((rule) => {
    if (rule.selectors[0] !== firstSelector) return;
    const inSupports =
      rule.parent?.type === 'atrule' && (rule.parent as postcss.AtRule).name === 'supports';
    if (inSupports !== insideSupports) return;
    rule.walkDecls((decl) => {
      out.set(decl.prop, decl.value);
    });
  });
  return out;
}

const dark = declarations(':root.dark');
const light = declarations(':root.light');

/** `var(--x123)` → `--x123` */
const name = (token: unknown) => String(token).slice(4, -1);

describe('appearance.css', () => {
  it('pins every seed, color, and surface token to the base palette values', () => {
    for (const mode of ['light', 'dark'] as const) {
      const decls = mode === 'dark' ? dark : light;
      for (const [key, value] of Object.entries(baseColorPalette[mode])) {
        const [group, token] = key.split('.');
        const vars = { seeds, colors, surface }[group as 'seeds' | 'colors' | 'surface'];
        const declared = decls.get(name(vars[token as keyof typeof vars]));
        // Tokens without a dark branch are the same in both modes and need no pin.
        if (declared === undefined) {
          expect(baseColorPalette.light[key]).toBe(baseColorPalette.dark[key]);
          continue;
        }
        expect(declared, `${mode} ${key}`).toBe(value);
      }
    }
  });

  it('covers the chart series and the shadow scale', () => {
    const tokens = [...Object.values(charts), ...Object.values(shadows)].filter((v) =>
      String(v).startsWith('var('),
    );
    expect(tokens).toHaveLength(15);
    for (const token of tokens) {
      expect(dark.has(name(token))).toBe(true);
      expect(light.has(name(token))).toBe(true);
    }
    expect(dark.get(name(charts.series1))).toBe('#3987e5');
    expect(light.get(name(charts.series1))).toBe('#2a78d6');
    expect(dark.get(name(shadows.ring))).toBe('0 0 0 2px #09090b, 0 0 0 4px #fafafa');
  });

  it('pins the same tokens in both modes and sets color-scheme', () => {
    expect([...light.keys()].sort()).toEqual([...dark.keys()].sort());
    expect(dark.get('color-scheme')).toBe('dark');
    expect(light.get('color-scheme')).toBe('light');
    expect(dark.get(hooks.colorScheme)).toBe('dark');
    expect(light.get(hooks.colorScheme)).toBe('light');
  });

  it('carries the fallbacks for browsers without relative color syntax', () => {
    expect(declarations(':root.dark', true).get(name(colors.primary))).toBe('#d3d3d3');
    expect(declarations(':root.light', true).get(name(colors.primary))).toBe('#2f2f32');
  });

  it('forces the accessibility adjustments of a theme in both modes', () => {
    const themeRules = (query: string, marker: string) => {
      const out = new Map<string, string>();
      root.walkRules((rule) => {
        const parent = rule.parent as postcss.AtRule;
        if (!parent.params.startsWith(query) || !rule.selectors[0].startsWith(marker)) return;
        rule.walkDecls((decl) => {
          out.set(decl.prop, decl.value);
        });
      });
      return out;
    };
    for (const key of ['reducedTransparency', 'moreContrast'] as const) {
      const query =
        key === 'moreContrast' ? '(prefers-contrast: more)' : '(prefers-reduced-transparency';
      for (const mode of ['light', 'dark'] as const) {
        const decls = themeRules(query, `.${mode} `);
        const tokens = liquidGlassTheme[key]!.tokens[mode];
        for (const [token, value] of Object.entries(tokens)) {
          const [group, prop] = token.split('.');
          const vars = { colors, surface, shadows }[group as 'colors' | 'surface' | 'shadows'];
          const declared = decls.get(name(vars[prop as keyof typeof vars]));
          // A token with one value in both modes needs no marker rule.
          if (declared === undefined) {
            expect(liquidGlassTheme.tokens.light[token]).toBe(liquidGlassTheme.tokens.dark[token]);
            continue;
          }
          expect(declared, `${key} ${mode} ${token}`).toBe(value);
        }
      }
    }
  });

  it('stands aside under forced colors', () => {
    expect(root.nodes.filter((node) => node.type !== 'comment')).toHaveLength(1);
    const guard = root.nodes.find((node) => node.type === 'atrule') as postcss.AtRule;
    expect(guard.params).toBe('not all and (forced-colors: active)');
  });
});
