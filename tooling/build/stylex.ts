import { transformAsync } from '@babel/core';
import stylexBabelPlugin from '@stylexjs/babel-plugin';
import stylexPostcssPlugin from '@stylexjs/postcss-plugin';
import { readdirSync, readFileSync } from 'node:fs';
import { copyFile } from 'node:fs/promises';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import postcss from 'postcss';
import type { TsdownPlugin } from 'tsdown';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const packagesRoot = path.join(repoRoot, 'packages');
const needsCompile = /stylex\.(create|defineVars|defineConsts|keyframes|createTheme)\s*\(/;
const clientDirective = /^\s*(['"])use client\1;?/;

const tokenAliases = {
  '@matix/tokens/colors.stylex': [path.join(packagesRoot, 'tokens/src/colors.stylex.ts')],
  '@matix/tokens/spacing.stylex': [path.join(packagesRoot, 'tokens/src/spacing.stylex.ts')],
  '@matix/tokens/radii.stylex': [path.join(packagesRoot, 'tokens/src/radii.stylex.ts')],
  '@matix/tokens/typography.stylex': [path.join(packagesRoot, 'tokens/src/typography.stylex.ts')],
  '@matix/tokens/shadows.stylex': [path.join(packagesRoot, 'tokens/src/shadows.stylex.ts')],
  '@matix/tokens/motion.stylex': [path.join(packagesRoot, 'tokens/src/motion.stylex.ts')],
  '@matix/tokens/z-index.stylex': [path.join(packagesRoot, 'tokens/src/z-index.stylex.ts')],
  '@matix/tokens/surface.stylex': [path.join(packagesRoot, 'tokens/src/surface.stylex.ts')],
  '@matix/tokens/charts.stylex': [path.join(packagesRoot, 'tokens/src/charts.stylex.ts')],
  '@matix/tokens/index.stylex': [path.join(packagesRoot, 'tokens/src/index.stylex.ts')],
  '@matix/core/*': [path.join(packagesRoot, 'core/src/*')],
};

const stylexOptions = {
  dev: false,
  runtimeInjection: false,
  genConditionalClasses: true,
  treeshakeCompensation: true,
  aliases: tokenAliases,
  unstable_moduleResolution: {
    type: 'commonJS',
    rootDir: repoRoot,
  },
};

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

      const result = await transformAsync(code, {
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

      if (!result?.code) return null;
      return { code: result.code, map: result.map };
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

function stylexSourceGlobs(packageName: StyledPackage): string[] {
  const globs = [path.join(packagesRoot, 'tokens/src/**/*.{ts,tsx}')];
  if (packageName !== 'tokens') globs.push(path.join(packagesRoot, 'core/src/**/*.{ts,tsx}'));
  if (packageName === 'components' || packageName === 'charts') {
    globs.push(path.join(packagesRoot, `${packageName}/src/**/*.{ts,tsx}`));
  }
  return globs;
}

/** Extract the complete CSS contract for a publishable leaf package. */
export function extractStylexCss(packageName: StyledPackage): () => Promise<void> {
  return async () => {
    const outputFile = path.join(packagesRoot, packageName, 'dist/globals.css');
    const result = await postcss([
      stylexPostcssPlugin({
        cwd: repoRoot,
        include: stylexSourceGlobs(packageName),
        useCSSLayers: false,
        babelConfig: {
          babelrc: false,
          configFile: false,
          presets: ['@babel/preset-typescript'],
          plugins: [['@stylexjs/babel-plugin', stylexOptions]],
        },
      }),
    ]).process('@stylex;\n', {
      from: path.join(packagesRoot, packageName, 'src/globals.css'),
      map: false,
    });

    if (!result.css.trim()) {
      throw new Error(`StyleX extracted no CSS for @matix/${packageName}`);
    }

    await mkdir(path.dirname(outputFile), { recursive: true });
    await writeFile(outputFile, `${result.css.trim()}\n`);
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
