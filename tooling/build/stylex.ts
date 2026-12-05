import { transformAsync } from '@babel/core';
import stylexBabelPlugin, { type Rule } from '@stylexjs/babel-plugin';
import { readdirSync, readFileSync } from 'node:fs';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { TsdownPlugin } from 'tsdown';
import stylexResolution from './stylex-resolution.cjs';

const { aliases, moduleResolution, packagesRoot, repoRoot } = stylexResolution;
const needsCompile = /stylex\.(create|defineVars|defineConsts|keyframes|createTheme)\s*\(/;
const clientDirective = /^\s*(['"])use client\1;?/;

// Shared by the JS transform and the CSS extraction. The two passes must
// resolve token imports identically or class names and stylesheet drift apart.
export const stylexOptions = {
  dev: false,
  runtimeInjection: false,
  genConditionalClasses: true,
  treeshakeCompensation: true,
  aliases,
  unstable_moduleResolution: moduleResolution,
};

async function compileStylex(code: string, file: string) {
  return transformAsync(code, {
    filename: file,
    babelrc: false,
    configFile: false,
    cwd: repoRoot,
    presets: [
      [
        '@babel/preset-typescript',
        { isTSX: file.endsWith('.tsx'), allExtensions: true, onlyRemoveTypeImports: true },
      ],
    ],
    plugins: [[stylexBabelPlugin, stylexOptions]],
    sourceMaps: true,
  });
}

function stylexRules(metadata: unknown): Rule[] {
  return (metadata as { stylex?: Rule[] } | undefined)?.stylex ?? [];
}

// An app compiles its own StyleX rules into a second sheet and ranks them for
// that sheet only. When an app declaration matches a matix one, both compile to
// the same `x…` class at different specificity, and the matix copy can beat the
// app's own media or pseudo rule. A separate prefix keeps the two sets of atomic
// classes apart. The prefix keeps the length, so source maps stay valid.
// Variables, themes, and keyframes keep their names, because app code computes
// those names itself.
const atomicClassToken = /(?<![\w-])x[0-9a-z]+(?![\w-])/g;

function libraryClassName(className: string): string {
  return `m${className.slice(1)}`;
}

function atomicClassNames(rules: Rule[]): Set<string> {
  return new Set(
    rules
      .filter(([name, { ltr }]) => ltr.includes(`.${name}`) && !ltr.includes(':root'))
      .map(([name]) => name),
  );
}

function renameClasses(text: string, names: Set<string>): string {
  return text.replace(atomicClassToken, (name) =>
    names.has(name) ? libraryClassName(name) : name,
  );
}

/** Compile static StyleX definitions before tsdown bundles each module. */
export function stylexCompilePlugin(): TsdownPlugin {
  return {
    name: 'matix:stylex-compile',
    enforce: 'pre',
    async transform(code, id) {
      const file = id.split('?')[0];
      if (!file.startsWith(packagesRoot) || !/\.tsx?$/.test(file) || !needsCompile.test(code)) {
        return null;
      }

      const result = await compileStylex(code, file);
      if (!result?.code) return null;
      const names = atomicClassNames(stylexRules(result.metadata));
      return { code: renameClasses(result.code, names), map: result.map };
    },
  };
}

function hasClientModule(directory: string): boolean {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (hasClientModule(file)) return true;
      continue;
    }
    if (!/\.(ts|tsx)$/.test(entry.name) || /\.(test|bench)\.(ts|tsx)$/.test(entry.name)) continue;
    if (clientDirective.test(readFileSync(file, 'utf8'))) return true;
  }
  return false;
}

/** Preserve React Server Component boundaries that bundling would otherwise discard. */
export function preserveClientDirectivesPlugin(): TsdownPlugin {
  const entryClientStatus = new Map<string, boolean>();

  return {
    name: 'matix:preserve-client-directives',
    renderChunk(code, chunk) {
      if (
        !chunk.isEntry ||
        !chunk.facadeModuleId ||
        /\.d\.(ts|mts|cts)$/.test(chunk.fileName) ||
        clientDirective.test(code)
      ) {
        return null;
      }

      const entryDirectory = path.dirname(chunk.facadeModuleId);
      let requiresClientBoundary = entryClientStatus.get(entryDirectory);
      if (requiresClientBoundary == null) {
        requiresClientBoundary = hasClientModule(entryDirectory);
        entryClientStatus.set(entryDirectory, requiresClientBoundary);
      }

      return requiresClientBoundary ? { code: `'use client';\n${code}`, map: null } : null;
    },
  };
}

type StyledPackage = 'tokens' | 'core' | 'components' | 'charts';

// Each sheet holds only its own package's rules and imports the sheet of the
// package below it. A bundler loads a shared sheet once, so an app that imports
// components and charts gets the tokens and core rules one time.
const sheetDependency: Record<StyledPackage, string | null> = {
  tokens: null,
  core: '@matixui/tokens/globals.css',
  components: '@matixui/core/globals.css',
  charts: '@matixui/core/globals.css',
};

const lowerPackages: Record<StyledPackage, StyledPackage[]> = {
  tokens: [],
  core: ['tokens'],
  components: ['tokens', 'core'],
  charts: ['tokens', 'core'],
};

// Test files define throwaway styles; they must not reach the shipped stylesheet.
const nonShippingSource = /(\.test\.tsx?|\.bench\.tsx?|\/test-utils\.tsx)$/;

function shippingSources(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...shippingSources(file));
    else if (/\.tsx?$/.test(entry.name) && !nonShippingSource.test(file)) files.push(file);
  }
  return files.sort();
}

const levelMarker = 'mtx-priority-level-';

/**
 * StyleX numbers its `:not(#\#)` specificity steps by the priority levels that
 * occur in one sheet, so the same property gets a different rank in each sheet.
 * A marker rule on every level up to the highest makes the step equal the
 * level, and all four matix sheets rank one property the same way.
 */
function processWithFixedLevels(rules: Rule[]): string {
  const highestLevel = Math.max(...rules.map(([, , priority]) => Math.floor(priority / 1000)));
  const markers: Rule[] = Array.from({ length: highestLevel + 1 }, (_, level) => [
    `${levelMarker}${level}`,
    { ltr: `.${levelMarker}${level}{}`, rtl: null },
    level * 1000,
  ]);
  return stylexBabelPlugin
    .processStylexRules([...rules, ...markers], { useLayers: false })
    .split('\n')
    .filter((line) => !line.includes(levelMarker))
    .join('\n');
}

async function packageRules(packageName: StyledPackage): Promise<Rule[][]> {
  const rulesPerFile: Rule[][] = [];
  for (const file of shippingSources(path.join(packagesRoot, packageName, 'src'))) {
    const code = readFileSync(file, 'utf8');
    if (!needsCompile.test(code)) continue;
    const result = await compileStylex(code, file);
    rulesPerFile.push(stylexRules(result?.metadata));
  }
  return rulesPerFile;
}

function isConstantRule([, rule]: Rule): boolean {
  const { constKey, constVal } = rule as { constKey?: unknown; constVal?: unknown };
  return constKey != null && constVal != null;
}

/** Extract the CSS for the StyleX sources of one publishable package. */
export function extractStylexCss(packageName: StyledPackage): () => Promise<void> {
  return async () => {
    const outputFile = path.join(packagesRoot, packageName, 'dist/globals.css');
    // `defineConsts` values are inlined at extraction and print no CSS of their
    // own, so the constants of the packages below must join this pass.
    const rules: Rule[] = [];
    for (const lower of lowerPackages[packageName]) {
      rules.push(...(await packageRules(lower)).flat().filter(isConstantRule));
    }
    for (const fileRules of await packageRules(packageName)) {
      const names = atomicClassNames(fileRules);
      for (const rule of fileRules) {
        const [name, { ltr, rtl }, priority] = rule;
        rules.push(
          names.has(name)
            ? [
                libraryClassName(name),
                { ltr: renameClasses(ltr, names), rtl: rtl && renameClasses(rtl, names) },
                priority,
              ]
            : rule,
        );
      }
    }

    if (rules.length === 0) {
      throw new Error(`StyleX extracted no CSS for @matixui/${packageName}`);
    }

    const dependency = sheetDependency[packageName];
    const header = dependency ? `@import "${dependency}";\n` : '';
    await mkdir(path.dirname(outputFile), { recursive: true });
    await writeFile(outputFile, `${header}${processWithFixedLevels(rules).trim()}\n`);
  };
}

/**
 * Copy the generated `<id>.css` theme stylesheets into dist.
 *
 * These carry the `--mtx-*` component hooks and are hand-authored CSS emitted
 * by `bun run gen:theme-css`, not StyleX output — so `extractStylexCss` never
 * sees them, and without this step the `./themes/<id>.css` exports would
 * resolve to files that don't ship.
 */
export async function copyThemeStylesheets(): Promise<void> {
  const sourceDir = path.join(packagesRoot, 'tokens/src/themes');
  const outputDir = path.join(packagesRoot, 'tokens/dist/themes');
  const sheets = readdirSync(sourceDir).filter((file) => file.endsWith('.css'));

  if (sheets.length === 0) {
    throw new Error(
      'No theme stylesheets found in tokens/src/themes — run `bun run gen:theme-css`.',
    );
  }

  await mkdir(outputDir, { recursive: true });
  for (const sheet of sheets) {
    await copyFile(path.join(sourceDir, sheet), path.join(outputDir, sheet));
  }
}
