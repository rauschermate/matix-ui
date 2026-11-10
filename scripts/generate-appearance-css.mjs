/**
 * Generate `packages/tokens/src/appearance.css`: force-light and force-dark
 * for every token that has a `prefers-color-scheme: dark` branch.
 *
 * The tokens put their dark values under the OS media query, so an app with a
 * manual toggle had to copy each dark value into its own `createTheme` calls,
 * and the copies drift. This script compiles the token sources with the same
 * StyleX options as the package build, then rewrites each rule under the dark
 * media query to a class selector. The values and the hashed variable names
 * come from the compiler, so the stylesheet cannot disagree with the tokens.
 *
 *   bun run gen:appearance-css           rewrite appearance.css
 *   bun run gen:appearance-css --check   exit 1 if the file is out of date (CI)
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import postcss from 'postcss';
import stylexPostcssPlugin from '@stylexjs/postcss-plugin';
import { stylexOptions } from '../tooling/build/stylex.ts';
import stylexResolution from '../tooling/build/stylex-resolution.cjs';

const { repoRoot, packagesRoot } = stylexResolution;
const tokensSrc = join(packagesRoot, 'tokens/src');
const outFile = join(tokensSrc, 'appearance.css');

const DARK_MEDIA = '(prefers-color-scheme: dark)';
const FORCED_COLORS = /forced-colors/;

const APPEARANCES = {
  dark: { cls: 'dark', attr: "[data-appearance='dark']" },
  light: { cls: 'light', attr: "[data-appearance='light']" },
};

async function compileTokens() {
  const result = await postcss([
    stylexPostcssPlugin({
      cwd: repoRoot,
      include: [join(tokensSrc, '**/*.{ts,tsx}')],
      exclude: ['**/*.test.{ts,tsx}', '**/*.bench.{ts,tsx}'],
      useCSSLayers: false,
      babelConfig: {
        babelrc: false,
        configFile: false,
        presets: ['@babel/preset-typescript'],
        plugins: [['@stylexjs/babel-plugin', stylexOptions]],
      },
    }),
  ]).process('@stylex;\n', { from: join(tokensSrc, 'globals.css'), map: false });
  return result.css;
}

/**
 * `defineVars` emits `:root, .x<group>`; `createTheme` emits
 * `.x<theme>.x<theme>, .x<theme>.x<theme>:root`. Anything else is a component
 * style and has no business here.
 */
function scopeOf(selector) {
  if (/^:root, \.x[0-9a-z]+$/.test(selector)) return ':root';
  const theme = selector.match(/^\.(x[0-9a-z]+)\.\1, \.\1\.\1:root$/);
  return theme ? theme[1] : null;
}

function collect(css) {
  /** scope → context → { light: Map, dark: Map } */
  const scopes = new Map();
  /** context → first position, so the output keeps the compiler's cascade order */
  const contextOrder = new Map();

  postcss.parse(css).walkRules((rule) => {
    const scope = scopeOf(rule.selector);
    if (!scope) return;

    const atRules = [];
    for (let node = rule.parent; node && node.type === 'atrule'; node = node.parent) {
      atRules.unshift(`@${node.name} ${node.params}`);
    }
    if (atRules.some((a) => FORCED_COLORS.test(a))) return;

    const isDark = atRules.includes(`@media ${DARK_MEDIA}`);
    const context = atRules.filter((a) => a !== `@media ${DARK_MEDIA}`);
    const key = context.join('\n');
    if (!contextOrder.has(key)) contextOrder.set(key, { context, position: contextOrder.size });

    if (!scopes.has(scope)) scopes.set(scope, new Map());
    const byContext = scopes.get(scope);
    if (!byContext.has(key)) byContext.set(key, { light: new Map(), dark: new Map() });
    const target = byContext.get(key)[isDark ? 'dark' : 'light'];
    rule.walkDecls((decl) => target.set(decl.prop, decl.value));
  });

  return { scopes, contextOrder };
}

/**
 * The light value for a variable in a context. A nested context such as the
 * relative-color-syntax fallback may only restate some variables; the rest
 * inherit the value of the enclosing context.
 */
function lightValue(byContext, context, prop) {
  for (let depth = context.length; depth >= 0; depth--) {
    const value = byContext.get(context.slice(0, depth).join('\n'))?.light.get(prop);
    if (value !== undefined) return value;
  }
  return undefined;
}

/**
 * `:root.<x>` outranks the `:root` rules in either media branch, so the class
 * on `<html>` wins wherever the stylesheet loads. The bare forms scope a
 * subtree, where no `:root` rule competes.
 */
function rootSelector({ cls, attr }) {
  return [`:root.${cls}`, `:root${attr}`, `.${cls}`, attr].join(',\n');
}

/**
 * A library theme class sits on `<html>`, on `<body>`, or on a subtree. Each
 * form outranks the theme's own `.t.t` and `.t.t:root` rules.
 */
function themeSelector(theme, { cls, attr }) {
  const t = `.${theme}.${theme}`;
  return [
    `.${cls} ${t}`,
    `${attr} ${t}`,
    `${t}.${cls}`,
    `${t}${attr}`,
    `${t}.${cls}:root`,
    `${t}${attr}:root`,
  ].join(',\n');
}

function rule(selector, decls, indent) {
  const pad = '  '.repeat(indent);
  const inner = '  '.repeat(indent + 1);
  const body = decls.map(([prop, value]) => `${inner}${prop}: ${value};`).join('\n');
  return `${pad}${selector.split('\n').join(`\n${pad}`)} {\n${body}\n${pad}}`;
}

function render({ scopes, contextOrder }) {
  const contexts = [...contextOrder.values()].sort(
    (a, b) => a.context.length - b.context.length || a.position - b.position,
  );

  const blocks = [];
  for (const { context } of contexts) {
    const key = context.join('\n');
    const rules = [];
    for (const [scope, byContext] of scopes) {
      const entry = byContext.get(key);
      if (!entry || entry.dark.size === 0) continue;

      const dark = [...entry.dark];
      const light = dark.map(([prop]) => {
        const value = lightValue(byContext, context, prop);
        if (value === undefined) {
          throw new Error(`${scope}: no light value for ${prop} in "${key || 'top level'}".`);
        }
        return [prop, value];
      });

      for (const [mode, decls] of [
        ['dark', dark],
        ['light', light],
      ]) {
        const isRoot = scope === ':root';
        const withScheme =
          isRoot && context.length === 0 ? [['color-scheme', mode], ...decls] : decls;
        const selector = isRoot
          ? rootSelector(APPEARANCES[mode])
          : themeSelector(scope, APPEARANCES[mode]);
        rules.push({ selector, decls: withScheme });
      }
    }
    if (rules.length === 0) continue;

    // Nest the rules inside the context's at-rules, outermost first, all
    // inside the forced-colors guard below.
    const depth = 1 + context.length;
    let text = rules.map((r) => rule(r.selector, r.decls, depth)).join('\n\n');
    for (let i = context.length - 1; i >= 0; i--) {
      const pad = '  '.repeat(1 + i);
      text = `${pad}${context[i]} {\n${text}\n${pad}}`;
    }
    blocks.push(text);
  }

  if (blocks.length === 0) throw new Error('No dark token rules found in the compiled tokens.');

  return `/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: the compiled token sources in packages/tokens/src
 * Regenerate: bun run gen:appearance-css
 *
 * Force light or dark appearance, whatever the OS setting. Put one of these
 * on <html> before first paint:
 *
 *   class="dark"   class="light"
 *   data-appearance="dark"   data-appearance="light"
 *
 * Every token with a dark branch follows: seeds, colors, surface, shadows,
 * charts, and the token half of the bundled themes. With neither marker, the
 * tokens follow prefers-color-scheme as before.
 *
 * The guard below keeps forced-colors mode in charge: under it, the system
 * colors in the tokens win.
 */
@media not all and (forced-colors: active) {
${blocks.join('\n\n')}
}
`;
}

const output = render(collect(await compileTokens()));

const check = process.argv.includes('--check');
let current = null;
try {
  current = readFileSync(outFile, 'utf-8');
} catch {}

if (check) {
  if (current !== output) {
    console.error('appearance.css is out of date. Run: bun run gen:appearance-css');
    process.exit(1);
  }
  console.log('appearance.css is up to date.');
} else if (current === output) {
  console.log('appearance.css already up to date.');
} else {
  writeFileSync(outFile, output);
  console.log('wrote packages/tokens/src/appearance.css');
}
