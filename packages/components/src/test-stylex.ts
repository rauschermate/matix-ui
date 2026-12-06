import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const repoRoot = path.resolve(__dirname, '../../..');
const requireFromRoot = createRequire(path.join(repoRoot, 'package.json'));
const resolution = requireFromRoot('./tooling/build/stylex-resolution.cjs') as {
  aliases: Record<string, string[]>;
  moduleResolution: unknown;
};
// The repo has no @types/babel__core, so the one function in use gets a local type.
const { transformAsync } = requireFromRoot('@babel/core') as {
  transformAsync: (code: string, options: object) => Promise<{ metadata?: object } | null>;
};
const CONST_FILES = ['hooks', 'motion', 'z-index'].map((name) =>
  path.join(repoRoot, `packages/tokens/src/${name}.stylex.ts`),
);

type StylexRule = [string, { ltr: string; constKey?: string; constVal?: string }, number];

async function compile(file: string): Promise<StylexRule[]> {
  const result = await transformAsync(readFileSync(file, 'utf8'), {
    filename: file,
    babelrc: false,
    configFile: false,
    cwd: repoRoot,
    presets: [['@babel/preset-typescript', { allExtensions: true }]],
    plugins: [
      [
        '@stylexjs/babel-plugin',
        {
          dev: true,
          runtimeInjection: false,
          genConditionalClasses: true,
          treeshakeCompensation: true,
          aliases: resolution.aliases,
          unstable_moduleResolution: resolution.moduleResolution,
        },
      ],
    ],
  });
  return (result?.metadata as { stylex?: StylexRule[] } | undefined)?.stylex ?? [];
}

let constsPromise: Promise<Map<string, string>> | undefined;

function loadConsts(): Promise<Map<string, string>> {
  constsPromise ??= (async () => {
    const consts = new Map<string, string>();
    for (const constFile of CONST_FILES) {
      for (const [, rule] of await compile(constFile)) {
        if (rule.constKey !== undefined) consts.set(rule.constKey, rule.constVal ?? '');
      }
    }
    return consts;
  })().catch((error: unknown) => {
    // Forget the failure, so the next test compiles again instead of reusing a stale rejection.
    constsPromise = undefined;
    throw error;
  });
  return constsPromise;
}

/**
 * Compiles a `*.styles.ts` file with the same StyleX options as
 * `vitest.stylex-plugin.ts` and maps each atomic class name to its CSS rule.
 * jsdom loads no StyleX CSS, so tests read the rules from here instead.
 * A file compiled alone references `defineConsts` values as `var(--hash)`;
 * the production build inlines them, so this helper inlines them too.
 */
export async function stylexRules(file: string): Promise<Map<string, string>> {
  const consts = await loadConsts();
  const inline = (css: string) =>
    css.replace(/var\(--([a-z0-9]+)\)/g, (match, key: string) => consts.get(key) ?? match);
  return new Map((await compile(file)).map(([className, rule]) => [className, inline(rule.ltr)]));
}

/** The CSS rules that apply to `element` through its StyleX classes. */
export function rulesFor(element: Element, rules: Map<string, string>): string {
  return [...element.classList].flatMap((name) => rules.get(name) ?? []).join('\n');
}
