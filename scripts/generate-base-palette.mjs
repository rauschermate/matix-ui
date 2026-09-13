/**
 * Generate `packages/tokens/src/base-palette.ts` from the token sources.
 *
 * The appearance floor mirrors every appearance-varying token value in
 * `colors.stylex.ts`, `seeds.stylex.ts` and `surface.stylex.ts` so the docs
 * app can force light/dark via `data-appearance` regardless of the OS
 * setting (the compiled tokens bind dark values to `prefers-color-scheme`,
 * which only follows the OS). Hand-maintaining that mirror was a proven
 * source of drift — this script parses the `defineVars` sources and emits
 * the whole file.
 *
 * Values may be template literals over the seed vars (`${seeds.accent}`);
 * they are re-emitted verbatim as template literals, so the generated
 * module keeps referencing the compiled seed variables at runtime.
 *
 *   bun run gen:base-palette           rewrite base-palette.ts
 *   bun run gen:base-palette --check   exit 1 if the file is out of date (CI)
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tokensDir = join(root, 'packages/tokens/src');
const outFile = join(tokensDir, 'base-palette.ts');

/**
 * Token names from the `VarGroup<{ … }>` type annotation — the declaration the
 * compiler checks, so it is the authority on what the palette must cover.
 */
function declaredTokens(file, src) {
  const m = src.match(/VarGroup<\{([\s\S]*?)\n\}>/);
  if (!m) throw new Error(`${file}: no VarGroup<{ … }> annotation — cannot verify coverage.`);
  const names = [...m[1].matchAll(/^\s*([a-zA-Z0-9]+)\??:/gm)].map((x) => x[1]);
  if (names.length === 0) throw new Error(`${file}: VarGroup<{ … }> declares no tokens.`);
  return names;
}

/**
 * The last value in a token's value position, where a value is a single-quoted
 * or backtick string following a colon (so an at-rule key written as a literal
 * string can't be mistaken for one).
 *
 * "Last" is load-bearing. A value may be a progressive-enhancement ladder —
 * `{ default: <literal fallback>, [RCS]: <derived expression> }` — and the floor
 * has to take the most capable rung: it is applied as inline styles, which carry
 * no at-rules, and the docs site targets browsers that support the derived form.
 */
function lastValue(segment) {
  let found = null;
  for (const m of segment.matchAll(/:\s*(?:'([^']*)'|`([^`]*)`)/g)) found = m[1] ?? m[2];
  return found;
}

/**
 * Parse a defineVars body into { name: { light, dark } }. Entries start at
 * two-space indent; a chunk runs to the next entry or the closing `});`.
 * String values may be '…' or `…` — only the latter can contain `${…}`,
 * which is why brace-counting parsers don't work here.
 *
 * Every failure here throws. A token this parser drops silently would fall
 * through to the OS `prefers-color-scheme` value — the exact leak the palette
 * exists to stop — and `--check` could not catch it, because the generator and
 * the generated file would agree on the same omission. The key set is checked
 * against the type declaration for the same reason: the entry regex is coupled
 * to the source's indentation, so a formatter change could otherwise drop an
 * entry without a word.
 */
function parseTokens(file) {
  const src = readFileSync(join(tokensDir, file), 'utf-8');
  const body = src.slice(src.indexOf('defineVars({'));
  const out = {};
  const entryRe = /^ {2}([a-zA-Z0-9]+): ([\s\S]*?)(?=\n {2}[a-zA-Z0-9]+: |\n\}\);)/gm;
  let m;
  while ((m = entryRe.exec(body)) !== null) {
    const [, name, chunk] = m;
    const fail = (what) => {
      throw new Error(
        `${file}: cannot read ${what} for '${name}'. Values must be a single-quoted ` +
          `or backtick string, optionally nested one level under an at-rule key.`,
      );
    };
    if (chunk.trimStart().startsWith('{')) {
      const darkAt = chunk.indexOf('[DARK]:');
      const hcAt = chunk.indexOf('[HC]:');
      const lightEnd = darkAt >= 0 ? darkAt : hcAt >= 0 ? hcAt : chunk.length;
      const light = lastValue(chunk.slice(0, lightEnd)) ?? fail("a 'default:' value");
      if (darkAt < 0) {
        out[name] = { light, dark: light };
        continue;
      }
      const darkEnd = hcAt > darkAt ? hcAt : chunk.length;
      const dark = lastValue(chunk.slice(darkAt, darkEnd)) ?? fail("a '[DARK]:' value");
      out[name] = { light, dark };
    } else {
      // A bare value: the chunk is the string itself, with no key before it.
      const bare = chunk.trim().match(/^(?:'([^']*)'|`([^`]*)`)/);
      const single = bare ? (bare[1] ?? bare[2]) : fail('the value');
      out[name] = { light: single, dark: single };
    }
  }

  const missing = declaredTokens(file, src).filter((name) => !(name in out));
  if (missing.length > 0) {
    throw new Error(
      `${file}: ${missing.length} declared token(s) not parsed: ${missing.join(', ')}. ` +
        `Entries must sit at two-space indent inside defineVars({ … }).`,
    );
  }
  return out;
}

const seedTokens = parseTokens('seeds.stylex.ts');
const colorTokens = parseTokens('colors.stylex.ts');
const surfaceTokens = parseTokens('surface.stylex.ts');

/** Emit `'key': value,` — template literal when the value interpolates seeds. */
function line(key, value) {
  const quoted = value.includes('${') ? `\`${value}\`` : `'${value}'`;
  return `    '${key}': ${quoted},`;
}

function appearanceBlock(mode) {
  const lines = [];
  lines.push('    // Seeds (per-appearance pins so derived formulas follow the toggle)');
  for (const [name, v] of Object.entries(seedTokens)) lines.push(line(`seeds.${name}`, v[mode]));
  lines.push('    // Colors');
  for (const [name, v] of Object.entries(colorTokens)) lines.push(line(`colors.${name}`, v[mode]));
  lines.push('    // Surface (appearance-varying subset)');
  for (const [name, v] of Object.entries(surfaceTokens)) {
    if (v.light === v.dark) continue; // non-varying tokens can't leak — skip
    lines.push(line(`surface.${name}`, v[mode]));
  }
  return lines.join('\n');
}

const needsSeeds = /\$\{seeds\./.test(JSON.stringify([colorTokens, surfaceTokens]));

const output = `/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: colors.stylex.ts, seeds.stylex.ts, surface.stylex.ts
 * Regenerate: bun run gen:base-palette
 *
 * Plain light/dark mirror of the appearance-varying token values.
 *
 * WHY THIS EXISTS
 * The compiled tokens encode their dark value as
 * \`@media (prefers-color-scheme: dark)\`, which follows the OS/browser setting
 * — NOT the app's \`data-appearance\` toggle. The docs site drives appearance
 * via \`data-appearance\` + inline CSS vars (see \`lib/use-site-theme.ts\`), and
 * a theme only sets inline vars for the subset of tokens it lists. Any token
 * a theme omits would fall through to the OS media query and show the wrong
 * value whenever the site appearance is forced opposite to the OS.
 * \`use-site-theme\` applies this palette as a floor for the active appearance,
 * with the theme's own tokens layered on top, so EVERY token follows the
 * toggle. Keys use the \`group.token\` form consumed by \`resolveTokens\`.
 */
${needsSeeds ? "import { seeds } from './seeds.stylex';\n" : ''}
export interface AppearancePalette {
  light: Record<string, string>;
  dark: Record<string, string>;
}

export const baseColorPalette: AppearancePalette = {
  light: {
${appearanceBlock('light')}
  },
  dark: {
${appearanceBlock('dark')}
  },
};
`;

const check = process.argv.includes('--check');
const current = (() => {
  try {
    return readFileSync(outFile, 'utf-8');
  } catch {
    return null;
  }
})();

if (check) {
  if (current !== output) {
    console.error('base-palette.ts is out of date. Run: bun run gen:base-palette');
    process.exit(1);
  }
  console.log('base-palette.ts is up to date.');
} else if (current === output) {
  console.log('base-palette.ts already up to date.');
} else {
  writeFileSync(outFile, output);
  console.log('wrote packages/tokens/src/base-palette.ts');
}
