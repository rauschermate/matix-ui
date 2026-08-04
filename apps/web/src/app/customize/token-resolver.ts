/**
 * Token resolver — maps semantic theme keys to compiled StyleX variable names.
 *
 * Theme definitions use semantic keys like 'colors.accent' or 'surface.bg'.
 * StyleX compiles these to hashed names like 'var(--x1abc123)'.
 * This module bridges the two at runtime.
 */

import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { fontSize, fontFamily } from '@matix/tokens/typography.stylex';
import { surface } from '@matix/tokens/surface.stylex';
import { charts } from '@matix/tokens/charts.stylex';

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
  ...buildMap('spacing', spacing as unknown as TokenRef),
  ...buildMap('radii', radii as unknown as TokenRef),
  ...buildMap('shadows', shadows as unknown as TokenRef),
  ...buildMap('fontSize', fontSize as unknown as TokenRef),
  ...buildMap('fontFamily', fontFamily as unknown as TokenRef),
  ...buildMap('surface', surface as unknown as TokenRef),
  ...buildMap('charts', charts as unknown as TokenRef),
};

/**
 * Stable aliases for tokens the `--mtx-*` hooks in globals.css derive from.
 * Compiled StyleX var names are hashed, so static CSS can't reference them;
 * these bridge vars are emitted alongside them wherever tokens are applied
 * (site root via use-site-theme, customize preview via inline style), keeping
 * the hooks in sync with theme presets and customize controls.
 */
const HOOK_SOURCE_VARS: Record<string, string> = {
  'colors.accent': '--colors-accent',
  'colors.bgBase': '--colors-bg-base',
};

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
    const hookSourceName = HOOK_SOURCE_VARS[key];
    if (hookSourceName) {
      resolved[hookSourceName] = value;
    }
  }
  return resolved;
}

/**
 * Generate CSS export string from semantic tokens.
 * Includes human-readable comments with semantic key names.
 */
export function generateCssExport(
  themeName: string,
  lightTokens: Record<string, string>,
  darkTokens: Record<string, string>,
): string {
  const line = (indent: string, key: string, value: string): string | null => {
    if (key.startsWith('--')) return `${indent}${key}: ${value};`;
    const alias = HOOK_SOURCE_VARS[key];
    const compiled = TOKEN_MAP[key];
    if (!compiled) return null;
    // Emit the stable alias alongside the hashed name — theme CSS derives from
    // the alias, so an export without it would resolve to the built-in fallback.
    const aliasLine = alias ? `${indent}${alias}: ${value};\n` : '';
    return `${aliasLine}${indent}${compiled}: ${value};  /* ${key} */`;
  };

  const lightLines = Object.entries(lightTokens)
    .map(([key, value]) => line('  ', key, value))
    .filter(Boolean);

  const darkLines = Object.entries(darkTokens)
    .map(([key, value]) => line('    ', key, value))
    .filter(Boolean);

  let css = `/* matix/ui — ${themeName} */\n:root {\n${lightLines.join('\n')}\n}`;

  if (darkLines.length > 0) {
    css += `\n\n@media (prefers-color-scheme: dark) {\n  :root {\n${darkLines.join('\n')}\n  }\n}`;
  }

  return css;
}
