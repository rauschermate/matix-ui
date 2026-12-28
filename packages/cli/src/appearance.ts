import postcss from 'postcss';

const DARK_MEDIA = '(prefers-color-scheme: dark)';
const FORCED_COLORS = /forced-colors:\s*active/;

const APPEARANCES = {
  dark: { cls: 'dark', attr: "[data-appearance='dark']" },
  light: { cls: 'light', attr: "[data-appearance='light']" },
} as const;

type Appearance = (typeof APPEARANCES)[keyof typeof APPEARANCES];
type Declarations = Map<string, string>;
type ByContext = Map<string, { light: Declarations; dark: Declarations }>;

interface Collected {
  scopes: Map<string, ByContext>;
  contextOrder: Map<string, { context: string[]; position: number }>;
}

export interface AppearanceHeader {
  /** Where the compiled tokens came from, e.g. `packages/tokens/src`. */
  source: string;
  /** The command that rewrites the file. */
  regenerate: string;
}

/**
 * `defineVars` emits `:root, .x<group>`; `createTheme` emits
 * `.x<theme>.x<theme>, .x<theme>.x<theme>:root`. Anything else is a component
 * style and has no business here.
 */
function scopeOf(selector: string): string | null {
  if (/^:root, \.x[0-9a-z]+$/.test(selector)) return ':root';
  const theme = selector.match(/^\.(x[0-9a-z]+)\.\1, \.\1\.\1:root$/);
  return theme ? theme[1] : null;
}

function collect(css: string): Collected {
  const scopes: Collected['scopes'] = new Map();
  // The output keeps the compiler's cascade order.
  const contextOrder: Collected['contextOrder'] = new Map();

  postcss.parse(css).walkRules((rule) => {
    const scope = scopeOf(rule.selector);
    if (!scope) return;

    const atRules: string[] = [];
    for (let node = rule.parent; node && node.type === 'atrule'; node = node.parent) {
      const atRule = node as postcss.AtRule;
      atRules.unshift(`@${atRule.name} ${atRule.params}`);
    }
    if (atRules.some((a) => FORCED_COLORS.test(a))) return;

    const isDark = atRules.includes(`@media ${DARK_MEDIA}`);
    const context = atRules.filter((a) => a !== `@media ${DARK_MEDIA}`);
    const key = context.join('\n');
    if (!contextOrder.has(key)) contextOrder.set(key, { context, position: contextOrder.size });

    if (!scopes.has(scope)) scopes.set(scope, new Map());
    const byContext = scopes.get(scope)!;
    if (!byContext.has(key)) byContext.set(key, { light: new Map(), dark: new Map() });
    const target = byContext.get(key)![isDark ? 'dark' : 'light'];
    rule.walkDecls((decl) => {
      target.set(decl.prop, decl.value);
    });
  });

  return { scopes, contextOrder };
}

/**
 * The light value for a variable in a context. A nested context such as the
 * relative-color-syntax fallback may only restate some variables; the rest
 * inherit the value of the enclosing context.
 */
function lightValue(byContext: ByContext, context: string[], prop: string): string | undefined {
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
function rootSelector({ cls, attr }: Appearance): string {
  return [`:root.${cls}`, `:root${attr}`, `.${cls}`, attr].join(',\n');
}

/**
 * A library theme class sits on `<html>`, on `<body>`, or on a subtree. Each
 * form outranks the theme's own `.t.t` and `.t.t:root` rules.
 */
function themeSelector(theme: string, { cls, attr }: Appearance): string {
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

function rule(selector: string, decls: [string, string][], indent: number): string {
  const pad = '  '.repeat(indent);
  const inner = '  '.repeat(indent + 1);
  const body = decls.map(([prop, value]) => `${inner}${prop}: ${value};`).join('\n');
  return `${pad}${selector.split('\n').join(`\n${pad}`)} {\n${body}\n${pad}}`;
}

function render({ scopes, contextOrder }: Collected, header: AppearanceHeader): string {
  const contexts = [...contextOrder.values()].sort(
    (a, b) => a.context.length - b.context.length || a.position - b.position,
  );

  const blocks: string[] = [];
  for (const { context } of contexts) {
    const key = context.join('\n');
    const rules: { selector: string; decls: [string, string][] }[] = [];
    for (const [scope, byContext] of scopes) {
      const entry = byContext.get(key);
      if (!entry || entry.dark.size === 0) continue;

      const dark = [...entry.dark];
      const light = dark.map(([prop]): [string, string] => {
        const value = lightValue(byContext, context, prop);
        if (value === undefined) {
          throw new Error(`${scope}: no light value for ${prop} in "${key || 'top level'}".`);
        }
        return [prop, value];
      });

      for (const [mode, decls] of [
        ['dark', dark],
        ['light', light],
      ] as const) {
        const isRoot = scope === ':root';
        // `--mtx-color-scheme` (`hooks.colorScheme`) carries the forced mode to a
        // component that sets its own color-scheme, such as CodeBlock.Root.
        const withScheme: [string, string][] =
          isRoot && context.length === 0
            ? [['color-scheme', mode], ['--mtx-color-scheme', mode], ...decls]
            : decls;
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
 * Source: the compiled token sources in ${header.source}
 * Regenerate: ${header.regenerate}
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

/**
 * Turn compiled token CSS into force-light and force-dark rules. The variable
 * and theme names are hashes of the token file paths, so the input must come
 * from the same compiler pass that builds the app.
 */
export function renderAppearanceCss(compiledTokensCss: string, header: AppearanceHeader): string {
  return render(collect(compiledTokensCss), header);
}
