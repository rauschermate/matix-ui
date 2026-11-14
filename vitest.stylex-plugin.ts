import { transformAsync } from '@babel/core';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Plugin } from 'vite';

const monoRoot = import.meta.dirname;
// Vite bundles this config into ESM, where a static import of a CommonJS file
// turns into a `require` that does not exist; load it at runtime instead.
const stylexResolution: typeof import('./tooling/build/stylex-resolution.cjs') = createRequire(
  path.join(monoRoot, 'package.json'),
)('./tooling/build/stylex-resolution.cjs');

// Calls that the StyleX compiler must rewrite — anything else runs fine untransformed.
const NEEDS_COMPILE_RE = /stylex\.(create|defineVars|defineConsts|keyframes|createTheme)\s*\(/;

/**
 * Vite plugin that runs the StyleX Babel plugin over workspace source files
 * inside vitest. Mirrors apps/web/stylex-webpack-plugin.cjs so tests exercise
 * the same compiled output as the app build.
 */
export function stylexPlugin(): Plugin {
  return {
    name: 'matix:stylex-compile',
    enforce: 'pre',
    async transform(code, id) {
      const file = id.split('?')[0];
      if (!/\.tsx?$/.test(file)) return null;
      if (!file.startsWith(path.join(monoRoot, 'packages'))) return null;
      if (!NEEDS_COMPILE_RE.test(code)) return null;

      const result = await transformAsync(code, {
        filename: file,
        babelrc: false,
        configFile: false,
        cwd: monoRoot,
        presets: [
          ['@babel/preset-typescript', { isTSX: file.endsWith('.tsx'), allExtensions: true }],
        ],
        plugins: [
          [
            '@stylexjs/babel-plugin',
            {
              dev: true,
              runtimeInjection: false,
              genConditionalClasses: true,
              treeshakeCompensation: true,
              aliases: stylexResolution.aliases,
              unstable_moduleResolution: stylexResolution.moduleResolution,
            },
          ],
        ],
        sourceMaps: true,
      });

      if (!result?.code) return null;
      return { code: result.code, map: result.map };
    },
  };
}
