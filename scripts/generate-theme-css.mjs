/**
 * Emit each theme's `hooks` as a stylesheet the package exports.
 *
 * Themes carry two kinds of value. Semantic `tokens` resolve to compiled StyleX
 * variables and are applied by the docs app's runtime — JS-only, by nature. But
 * the `--mtx-*` component hooks can't work that way: Button, Field, Switch,
 * Slider and Progress read them as string literals in their StyleX styles
 * precisely so themes authored outside the compiler can set them, and nothing
 * in the packages applies theme values at runtime. Without a stylesheet, a
 * consumer who installs @matix/tokens gets a theme object nobody applies and
 * completely flat controls.
 *
 * So the theme definition stays the single source of truth and this script
 * emits the CSS. Selectors are attribute-scoped rather than `:root`-anchored so
 * a theme applies to a subtree (the customize preview pane) as readily as to
 * the page.
 *
 *   bun run gen:theme-css           write packages/tokens/src/themes/<id>.css
 *   bun run gen:theme-css --check   exit 1 if any file is out of date (CI)
 */

import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const themesDir = join(root, 'packages/tokens/src/themes');

/** Theme modules to scan. A theme without `hooks` is skipped. */
const THEME_MODULES = ['modern', 'liquid-glass', 'skeuomorphic', 'claymorphic'];

const BANNER = `/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: %SOURCE%
 * Regenerate: bun run gen:theme-css
 *
 * Component hooks for the %NAME% theme. Import alongside the theme definition:
 *
 *   import { %EXPORT% } from '@matix/tokens/themes/%ID%';
 *   import '@matix/tokens/themes/%ID%.css';
 *
 * The theme object alone leaves every control flat — the hooks below are what
 * Button, Field, Switch, Slider and Progress actually read.
 */`;

/** Wrap a long declaration across lines at top-level commas, for readability. */
function formatDeclaration(prop, value, indent = '  ') {
  const oneLine = `${indent}${prop}: ${value};`;
  if (oneLine.length <= 100) return oneLine;

  // Split on commas that aren't inside parentheses — the shadow layer boundaries.
  const parts = [];
  let depth = 0;
  let current = '';
  for (const char of value) {
    if (char === '(') depth++;
    else if (char === ')') depth--;
    if (char === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  parts.push(current.trim());

  if (parts.length === 1) return oneLine;
  return `${indent}${prop}:\n${parts.map((p) => `${indent}  ${p}`).join(',\n')};`;
}

function block(selector, entries) {
  const body = Object.entries(entries)
    .map(([prop, value]) => formatDeclaration(prop, value))
    .join('\n');
  return `${selector} {\n${body}\n}`;
}

function render(theme, sourceFile, exportName) {
  const banner = BANNER.replace('%SOURCE%', sourceFile)
    .replaceAll('%NAME%', theme.name)
    .replaceAll('%ID%', theme.id)
    .replace('%EXPORT%', exportName);

  const parts = [banner, '', block(`[data-theme='${theme.id}']`, theme.hooks.base)];

  if (theme.hooks.dark && Object.keys(theme.hooks.dark).length > 0) {
    // Both forms are needed: the second matches when the theme sits on the same
    // element as the appearance flag (the page root), the first when it sits on
    // a descendant (a themed preview pane).
    const selector = [
      `[data-appearance='dark'] [data-theme='${theme.id}']`,
      `[data-appearance='dark'][data-theme='${theme.id}']`,
    ].join(',\n');
    parts.push('', block(selector, theme.hooks.dark));
  }

  return `${parts.join('\n')}\n`;
}

/**
 * Run the repo formatter over a file. oxfmt formats CSS as well as TS, so
 * output that skipped this would fail CI's format check — and "fixing" it by
 * hand would then fail the drift check. Formatting here keeps both agreeing.
 */
function format(path) {
  const bin = join(root, 'node_modules/.bin/oxfmt');
  const result = spawnSync(bin, [path], { encoding: 'utf8' });
  if (result.error?.code === 'ENOENT') {
    console.error(
      `oxfmt not found at ${relative(root, bin)}.\n` +
        'It must be a declared devDependency — `bunx oxfmt` resolves without one, ' +
        'so a missing entry only shows up here and in a clean install.',
    );
    process.exit(1);
  }
  if (result.status !== 0) {
    const detail = [result.stderr, result.stdout, result.error?.message]
      .filter(Boolean)
      .join('\n')
      .trim();
    console.error(
      `oxfmt exited ${result.status} on ${relative(root, path)}${detail ? `:\n${detail}` : ' with no output.'}`,
    );
    process.exit(1);
  }
  return readFileSync(path, 'utf8');
}

/** Render → format, without committing to the real file. */
function renderFormatted(theme, moduleName, exportName) {
  // Not a dotfile: formatters and linters routinely skip hidden paths, and a
  // silently-skipped scratch file would make the check compare against
  // unformatted output.
  const scratch = join(themesDir, `${theme.id}.generated-check.css`);
  try {
    writeFileSync(scratch, render(theme, `${moduleName}.ts`, exportName));
    return format(scratch);
  } finally {
    rmSync(scratch, { force: true });
  }
}

const check = process.argv.includes('--check');
const stale = [];
let written = 0;

for (const moduleName of THEME_MODULES) {
  const sourcePath = join(themesDir, `${moduleName}.ts`);
  if (!existsSync(sourcePath)) continue;

  const module = await import(sourcePath);
  const [exportName, theme] =
    Object.entries(module).find(
      ([, value]) => value && typeof value === 'object' && 'id' in value,
    ) ?? [];
  if (!theme?.hooks) continue;

  const outPath = join(themesDir, `${theme.id}.css`);
  const next = renderFormatted(theme, moduleName, exportName);
  const current = existsSync(outPath) ? readFileSync(outPath, 'utf8') : null;

  if (current === next) continue;

  if (check) {
    stale.push(relative(root, outPath));
  } else {
    writeFileSync(outPath, next);
    console.log(`  wrote ${relative(root, outPath)}`);
    written++;
  }
}

if (check) {
  if (stale.length > 0) {
    console.error(`Theme CSS out of date:\n${stale.map((f) => `  ${f}`).join('\n')}`);
    console.error('\nRun `bun run gen:theme-css` and commit the result.');
    process.exit(1);
  }
  console.log('Theme CSS is up to date.');
} else {
  console.log(written === 0 ? 'Theme CSS already up to date.' : `Generated ${written} file(s).`);
}
