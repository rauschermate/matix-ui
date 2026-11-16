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
import { renderAppearanceCss } from '../packages/cli/src/appearance.ts';
import stylexPostcssPlugin from '@stylexjs/postcss-plugin';
import { stylexOptions } from '../tooling/build/stylex.ts';
import stylexResolution from '../tooling/build/stylex-resolution.cjs';

const { repoRoot, packagesRoot } = stylexResolution;
const tokensSrc = join(packagesRoot, 'tokens/src');
const outFile = join(tokensSrc, 'appearance.css');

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

const output = renderAppearanceCss(await compileTokens(), {
  source: 'packages/tokens/src',
  regenerate: 'bun run gen:appearance-css',
});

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
