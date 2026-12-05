/**
 * Token resolver — maps semantic theme keys to compiled StyleX variable names.
 *
 * Theme definitions use semantic keys like 'colors.primary' or 'surface.bg'.
 * StyleX compiles these to hashed names like 'var(--x1abc123)'.
 * This module bridges the two at runtime.
 */

import { colors } from '@matixui/tokens/colors.stylex';
import { seeds } from '@matixui/tokens/seeds.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { shadows } from '@matixui/tokens/shadows.stylex';
import { fontSize, fontFamily } from '@matixui/tokens/typography.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { charts } from '@matixui/tokens/charts.stylex';

/** Extract CSS custom property name from a StyleX var reference */
function varName(token: string): string {
  const s = String(token);
  if (s.startsWith('var(')) return s.slice(4, -1);
  return s;
}

type TokenRef = Record<string, unknown>;

function buildMap(prefix: string, tokenGroup: TokenRef): Record<string, string> {
  const map: Record<string, string> = {};
  for (const key of Object.keys(tokenGroup)) {
    map[`${prefix}.${key}`] = varName(tokenGroup[key] as string);
  }
  return map;
}

/** Maps semantic keys to compiled CSS variable names */
export const TOKEN_MAP: Record<string, string> = {
  ...buildMap('colors', colors as unknown as TokenRef),
  ...buildMap('seeds', seeds as unknown as TokenRef),
  ...buildMap('spacing', spacing as unknown as TokenRef),
  ...buildMap('radii', radii as unknown as TokenRef),
  ...buildMap('shadows', shadows as unknown as TokenRef),
  ...buildMap('fontSize', fontSize as unknown as TokenRef),
  ...buildMap('fontFamily', fontFamily as unknown as TokenRef),
  ...buildMap('surface', surface as unknown as TokenRef),
  ...buildMap('charts', charts as unknown as TokenRef),
};

/**
 * Stable, readable alias for a semantic token: `colors.bgBase` → `--colors-bg-base`.
 *
 * Compiled StyleX names are hashed *and* build-specific — they depend on the
 * source path and config, so `--x1ixtxnz` from one build won't match another.
 * Static CSS can't reference them and neither can a human. Every token gets an
 * alias emitted alongside its hashed name wherever tokens are applied (site
 * root via use-site-theme, customize preview via inline style), which is what
 * lets theme stylesheets derive from `--colors-primary` and what makes the
 * "Copy CSS" export legible.
 */
export function aliasFor(key: string): string | null {
  if (!TOKEN_MAP[key]) return null;
  const dot = key.indexOf('.');
  if (dot < 1) return null;
  const group = key.slice(0, dot);
  const name = key.slice(dot + 1).replace(/([a-z0-9])([A-Z])/g, '$1-$2');
  return `--${group}-${name}`.toLowerCase();
}

/**
 * Resolve a theme's semantic token map to compiled CSS variable overrides.
 */
export function resolveTokens(semanticTokens: Record<string, string>): Record<string, string> {
  const resolved: Record<string, string> = {};
  for (const [key, value] of Object.entries(semanticTokens)) {
    // Raw custom properties pass through verbatim. Themes whose token values are
    // `color-mix()` expressions (Skeuomorphic) declare the seeds those
    // expressions read — `--mtx-skeu-tint` and friends — as plain hook vars, so
    // a slider can drive a derivation without a StyleX token standing in for it.
    if (key.startsWith('--')) {
      resolved[key] = value;
      continue;
    }
    const compiledName = TOKEN_MAP[key];
    if (compiledName) {
      resolved[compiledName] = value;
    }
    const alias = aliasFor(key);
    if (alias) {
      resolved[alias] = value;
    }
  }
  return resolved;
}

/**
 * Generate a CSS export from semantic tokens.
 *
 * The readable aliases carry the values — those are the part worth editing.
 * Compiled StyleX names appear once at the end as forwarding declarations
 * rather than being repeated with literal values in both appearances, so a
 * value lives in exactly one place and dark mode can't drift from light.
 */
export function generateCssExport(
  themeName: string,
  lightTokens: Record<string, string>,
  darkTokens: Record<string, string>,
): string {
  const line = (indent: string, key: string, value: string): string | null => {
    // Raw hook vars (`--mtx-skeu-tint`) are already readable and are read by
    // the theme stylesheet directly, so they pass through as-is.
    if (key.startsWith('--')) return `${indent}${key}: ${value};`;
    const alias = aliasFor(key);
    return alias ? `${indent}${alias}: ${value};` : null;
  };

  const lightLines = Object.entries(lightTokens)
    .map(([key, value]) => line('  ', key, value))
    .filter(Boolean);

  const darkLines = Object.entries(darkTokens)
    .map(([key, value]) => line('    ', key, value))
    .filter(Boolean);

  // One binding per token that appears in either appearance. `var()` forwarding
  // means these never need repeating — override an alias anywhere, in any
  // media query or scope, and the binding follows.
  const bindings = [...new Set([...Object.keys(lightTokens), ...Object.keys(darkTokens)])]
    .filter((key) => !key.startsWith('--'))
    .map((key) => {
      const alias = aliasFor(key);
      return alias ? `  ${TOKEN_MAP[key]}: var(${alias});  /* ${key} */` : null;
    })
    .filter(Boolean);

  const header = [
    `/* matix/ui — ${themeName}`,
    ' *',
    ' * Edit the variables below. The bindings at the end wire them to the',
    ' * names matix/ui components compile to — those are generated per build,',
    ' * so regenerate this export if you upgrade the library.',
    ' */',
  ].join('\n');

  let css = `${header}\n:root {\n${lightLines.join('\n')}\n}`;

  if (darkLines.length > 0) {
    css += `\n\n@media (prefers-color-scheme: dark) {\n  :root {\n${darkLines.join('\n')}\n  }\n}`;
  }

  if (bindings.length > 0) {
    css += `\n\n/* ── Compiled bindings — generated names, do not edit ── */\n:root {\n${bindings.join('\n')}\n}`;
  }

  return css;
}
