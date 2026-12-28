/**
 * Emit the two shippable halves of every theme, from its definition.
 *
 * A theme has to reach components through two different mechanisms, and
 * neither one covers both:
 *
 *   <id>.css        The `--mtx-*` component hooks, from the theme's `hooks`
 *                   map. Button, Field, Switch, Slider and Progress read these
 *                   as string literals precisely so themes authored outside
 *                   the StyleX compiler can set them. Selectors are
 *                   attribute-scoped rather than `:root`-anchored, so a theme
 *                   applies to a subtree (a preview pane) as readily as to the
 *                   page.
 *
 *   <id>.theme.ts   `stylex.createTheme()` overrides, from the theme's
 *                   `tokens` map. Surface components — Card, Dialog, Popover,
 *                   Menu, Toast, Drawer, Select — read StyleX tokens, whose
 *                   names are hashed and build-specific. No static CSS can set
 *                   those, so they need a compile-time theme resolved in the
 *                   consumer's own build.
 *
 * Nothing in the packages applies theme values at runtime — only the docs app
 * does, via inline styles. Without both artifacts a consumer installing
 * @matixui/tokens gets a theme object nobody applies: flat controls from the
 * first gap, white surfaces from the second.
 *
 * The theme definition stays the single source of truth for both.
 *
 *   bun run gen:theme-css           write packages/tokens/src/themes/<id>.{css,theme.ts}
 *   bun run gen:theme-css --check   exit 1 if any file is out of date (CI)
 */

import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const themesDir = join(root, 'packages/tokens/src/themes');

/** Theme modules to scan. A theme without `hooks` is skipped. */
const THEME_MODULES = ['swiss', 'modern', 'liquid-glass', 'skeuomorphic', 'claymorphic'];

const BANNER = `/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: %SOURCE%
 * Regenerate: bun run gen:theme-css
 *
 * Component hooks for the %NAME% theme. Import alongside the theme definition:
 *
 *   import { %EXPORT% } from '@matixui/tokens/themes/%ID%';
 *   import '@matixui/tokens/themes/%ID%.css';
 *
 * The theme object alone leaves every control flat — the hooks below are what
 * Button, Field, Switch, Slider and Progress actually read.
 *
 * The dark hooks follow the OS, and \`class="dark"\` / \`class="light"\` or
 * \`data-appearance\` override it, the same as @matixui/tokens/appearance.css.%ADJUSTMENTS%
 */`;

const ADJUSTMENT_NOTE = `
 *
 * The last blocks follow \`prefers-reduced-transparency\` and \`prefers-contrast\`.`;

/**
 * The accessibility media queries, in the order the theme type declares them.
 * They exclude each other and forced colors, so no two of them set one variable
 * at the same time: StyleX sorts equal at-rules by name, not by source order.
 */
const ADJUSTMENTS = [
  {
    key: 'reducedTransparency',
    constant: 'LESS_TRANSPARENCY',
    media:
      '(prefers-reduced-transparency: reduce) and (not (prefers-contrast: more)) and (forced-colors: none)',
  },
  {
    key: 'moreContrast',
    constant: 'MORE_CONTRAST',
    media: '(prefers-contrast: more) and (forced-colors: none)',
  },
];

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
    .replace('%EXPORT%', exportName)
    .replace('%ADJUSTMENTS%', ADJUSTMENTS.some(({ key }) => theme[key]) ? ADJUSTMENT_NOTE : '');

  const themeSelector = `[data-theme='${theme.id}']`;
  const parts = [banner, '', block(themeSelector, theme.hooks.base)];

  const dark = theme.hooks.dark ?? {};
  if (Object.keys(dark).length > 0) {
    const light = Object.fromEntries(
      Object.keys(dark).map((prop) => {
        const value = theme.hooks.base[prop];
        if (value === undefined) throw new Error(`${theme.id}: no base value for ${prop}.`);
        return [prop, value];
      }),
    );
    parts.push(
      '',
      `@media (prefers-color-scheme: dark) {\n${block(themeSelector, dark)}\n}`,
      '',
      block(appearanceSelector(theme.id, APPEARANCES.dark), dark),
      '',
      block(appearanceSelector(theme.id, APPEARANCES.light), light),
    );
  }

  for (const { key, media } of ADJUSTMENTS) {
    if (!theme[key]) continue;
    parts.push('', `@media ${media} {\n${renderAdjustment(theme, theme[key].hooks)}\n}`);
  }

  return `${parts.join('\n')}\n`;
}

/**
 * The hook blocks inside an accessibility media query. They repeat the
 * appearance selectors, because a bare theme selector loses to the
 * `.dark` / `.light` rules outside the query.
 */
function renderAdjustment(theme, adjustment) {
  const adjustedDark = adjustment.dark ?? {};
  const base = { ...adjustment.base };
  for (const prop of Object.keys(adjustedDark)) base[prop] ??= theme.hooks.base[prop];

  for (const [prop, value] of Object.entries(base)) {
    if (value === undefined || theme.hooks.base[prop] === undefined) {
      throw new Error(`${theme.id}: no base value for ${prop}.`);
    }
  }

  const marked = Object.keys(base).filter(
    (prop) => prop in adjustedDark || prop in (theme.hooks.dark ?? {}),
  );
  const light = Object.fromEntries(marked.map((prop) => [prop, base[prop]]));
  const dark = Object.fromEntries(marked.map((prop) => [prop, adjustedDark[prop] ?? base[prop]]));

  const themeSelector = `[data-theme='${theme.id}']`;
  const blocks = [block(themeSelector, base)];
  if (marked.length > 0) {
    blocks.push(
      `@media (prefers-color-scheme: dark) {\n${block(themeSelector, dark)}\n}`,
      block(appearanceSelector(theme.id, APPEARANCES.dark), dark),
      block(appearanceSelector(theme.id, APPEARANCES.light), light),
    );
  }
  return blocks.join('\n\n');
}

/** The same markers as `@matixui/tokens/appearance.css`. */
const APPEARANCES = {
  dark: { cls: 'dark', attr: "[data-appearance='dark']" },
  light: { cls: 'light', attr: "[data-appearance='light']" },
};

/**
 * The descendant form matches a theme on a subtree (a preview pane); the
 * compound form matches a theme on the same element as the marker (`<html>`).
 * Each outranks the bare theme rule under the OS media query.
 */
function appearanceSelector(id, { cls, attr }) {
  const t = `[data-theme='${id}']`;
  return [`.${cls} ${t}`, `.${cls}${t}`, `${attr} ${t}`, `${attr}${t}`].join(',\n');
}

/** Semantic token group → the module its VarGroup lives in. */
const VAR_GROUPS = {
  colors: 'colors.stylex',
  surface: 'surface.stylex',
  radii: 'radii.stylex',
  shadows: 'shadows.stylex',
  charts: 'charts.stylex',
};

/**
 * The forced-colors keyword each base token declares under `[HC]`, keyed by
 * `group.prop`. A theme class sets its values at higher specificity than the
 * base `:root` rules, so a theme value without its own `[HC]` branch would
 * replace the system color in forced-colors mode and hide fills and states.
 */
function forcedColorKeywords() {
  const out = {};
  for (const [group, file] of Object.entries(VAR_GROUPS)) {
    const src = readFileSync(join(root, 'packages/tokens/src', `${file}.ts`), 'utf-8');
    const body = src.slice(src.indexOf('defineVars({'));
    const entryRe = /^ {2}([a-zA-Z0-9]+): ([\s\S]*?)(?=\n {2}[a-zA-Z0-9]+: |\n\}\);)/gm;
    for (const [, name, chunk] of body.matchAll(entryRe)) {
      const hc = chunk.match(/\[HC\]:\s*'([^']+)'/);
      if (hc) out[`${group}.${name}`] = hc[1];
    }
  }
  return out;
}

const HC_KEYWORDS = forcedColorKeywords();

const camel = (id) => id.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const quote = (v) => `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/**
 * Render a theme's semantic tokens as `stylex.createTheme()` calls.
 *
 * The `--mtx-*` stylesheet themes Button, Field, Switch, Slider and Progress,
 * but it can't touch anything reading a StyleX token — `defineVars` names are
 * hashed and build-specific, so no static CSS can set them. That left Card,
 * Dialog, Popover, Menu, Toast, Drawer and the Select/Combobox dropdowns at
 * their default white for anyone outside the docs app, whose runtime writes
 * the hashed names as inline styles.
 *
 * `createTheme` is the mechanism that does reach them: it resolves the hashes
 * at compile time in the consumer's own build. Dark values ride along as a
 * `prefers-color-scheme` condition, matching how the base tokens already
 * declare theirs.
 */
function renderTheme(theme, moduleName) {
  const light = theme.tokens.light;
  const dark = theme.tokens.dark;
  const keys = [...new Set([...Object.keys(light), ...Object.keys(dark)])].filter(
    // Raw hook vars aren't StyleX tokens; they ship in the stylesheet instead.
    (k) => !k.startsWith('--') && VAR_GROUPS[k.slice(0, k.indexOf('.'))],
  );

  const byGroup = {};
  for (const key of keys) {
    const dot = key.indexOf('.');
    (byGroup[key.slice(0, dot)] ??= []).push(key.slice(dot + 1));
  }

  const adjustments = ADJUSTMENTS.filter(({ key }) => theme[key]);
  for (const { key } of adjustments) {
    const { tokens } = theme[key];
    for (const token of [...Object.keys(tokens.light), ...Object.keys(tokens.dark)]) {
      if (!keys.includes(token)) throw new Error(`${theme.id}: ${key} sets ${token} alone.`);
    }
  }

  const used = Object.keys(byGroup).sort();
  if (used.length === 0) return null;

  const name = camel(theme.id);
  const imports = used.map((g) => `import { ${g} } from '../${VAR_GROUPS[g]}';`).join('\n');

  const themes = used.map((group) => {
    const decls = byGroup[group]
      .map((prop) => {
        const key = `${group}.${prop}`;
        const l = light[key] ?? dark[key];
        const d = dark[key] ?? light[key];
        const hc = HC_KEYWORDS[key];
        const branches = [`default: ${quote(l)}`];
        if (l !== d) branches.push(`[DARK]: ${quote(d)}`);
        if (hc) branches.push(`[HC]: ${quote(hc)}`);
        for (const { key: adjustment, constant } of adjustments) {
          const { tokens } = theme[adjustment];
          if (!(key in tokens.light) && !(key in tokens.dark)) continue;
          const al = tokens.light[key] ?? l;
          const ad = tokens.dark[key] ?? d;
          // appearance.css forces light and dark from the DARK branches, so a
          // token with one outside the query needs one inside it too.
          branches.push(
            l === d && al === ad
              ? `[${constant}]: ${quote(al)}`
              : `[${constant}]: { default: ${quote(al)}, [DARK]: ${quote(ad)} }`,
          );
        }
        const value = branches.length === 1 ? quote(l) : `{ ${branches.join(', ')} }`;
        return `  ${quote(prop)}: ${value},`;
      })
      .join('\n');
    const varName = `${name}${group[0].toUpperCase()}${group.slice(1)}`;
    return {
      varName,
      code: `export const ${varName}: Theme<typeof ${group}> = stylex.createTheme(${group}, {\n${decls}\n});`,
    };
  });

  const tupleType = used.map((g) => `Theme<typeof ${g}>`).join(', ');

  // A theme with no `hooks` map ships no stylesheet, so telling the reader to
  // import one hands them a module that was never written. Swiss is the case:
  // it leaves every component hook at its default, and these token overrides
  // ARE the whole theme.
  const usage = theme.hooks
    ? ` * Apply it alongside the stylesheet, on the same element or an ancestor —
 * both are needed, and the values here reference variables the stylesheet
 * defines:
 *
 *   import '@matixui/tokens/themes/${theme.id}.css';
 *   import { ${name}Tokens } from '@matixui/tokens/themes/${theme.id}.theme';
 *
 *   <div data-theme="${theme.id}" {...stylex.props(...${name}Tokens)}>
 *
 * The \`data-theme\` attribute activates the stylesheet's \`--mtx-*\` hooks;
 * the class activates these token overrides. Dark mode follows
 * \`prefers-color-scheme\`, as the base tokens do.`
    : ` * This theme sets no \`--mtx-*\` component hooks, so it ships no stylesheet
 * and there is nothing to import alongside — these token overrides are the
 * whole theme. Apply them on the element or an ancestor:
 *
 *   import { ${name}Tokens } from '@matixui/tokens/themes/${theme.id}.theme';
 *
 *   <div {...stylex.props(...${name}Tokens)}>
 *
 * Dark mode follows \`prefers-color-scheme\`, as the base tokens do.`;

  return `/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: ${moduleName}.ts
 * Regenerate: bun run gen:theme-css
 *
 * StyleX token overrides for the ${theme.name} theme — the half of the theme
 * that static CSS cannot express, because \`defineVars\` names are hashed at
 * compile time. Surface components (Card, Dialog, Popover, Menu, Toast,
 * Drawer, Select) read those tokens, so without this they stay unthemed.
 *
${usage}
 *
 * Note: createTheme has strict static analysis — import this module directly,
 * never through a barrel, or the compiler won't resolve it.
 */
import * as stylex from '@stylexjs/stylex';
import type { Theme } from '@stylexjs/stylex';
${imports}

const DARK = '@media (prefers-color-scheme: dark)';
const HC = '@media (forced-colors: active)';${adjustments
    .map(({ constant, media }) => `\nconst ${constant} = '@media ${media}';`)
    .join('')}

${themes.map((t) => t.code).join('\n\n')}

/** Convenience tuple — spread into stylex.props(). */
export const ${name}Tokens: readonly [${tupleType}] = [
${themes.map((t) => `  ${t.varName},`).join('\n')}
];
`;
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
function renderFormatted(content, id, extension) {
  // Not a dotfile: formatters and linters routinely skip hidden paths, and a
  // silently-skipped scratch file would make the check compare against
  // unformatted output.
  const scratch = join(themesDir, `${id}.generated-check.${extension}`);
  try {
    writeFileSync(scratch, content);
    return format(scratch);
  } finally {
    rmSync(scratch, { force: true });
  }
}

const check = process.argv.includes('--check');
const stale = [];
let written = 0;

/** Compare a rendered artifact against what's on disk; write or flag it. */
function reconcile(outPath, next) {
  const current = existsSync(outPath) ? readFileSync(outPath, 'utf8') : null;
  if (current === next) return;
  if (check) {
    stale.push(relative(root, outPath));
  } else {
    writeFileSync(outPath, next);
    console.log(`  wrote ${relative(root, outPath)}`);
    written++;
  }
}

for (const moduleName of THEME_MODULES) {
  const sourcePath = join(themesDir, `${moduleName}.ts`);
  if (!existsSync(sourcePath)) continue;

  const module = await import(sourcePath);
  const [exportName, theme] =
    Object.entries(module).find(
      ([, value]) => value && typeof value === 'object' && 'id' in value,
    ) ?? [];
  if (!theme) continue;

  // StyleX token overrides — emitted for any theme, hooks or not.
  const themeSource = renderTheme(theme, moduleName);
  if (themeSource) {
    reconcile(
      join(themesDir, `${theme.id}.theme.ts`),
      renderFormatted(themeSource, theme.id, 'ts'),
    );
  }

  if (!theme.hooks) continue;

  const outPath = join(themesDir, `${theme.id}.css`);
  const next = renderFormatted(render(theme, `${moduleName}.ts`, exportName), theme.id, 'css');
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
