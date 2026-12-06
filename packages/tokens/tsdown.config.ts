import { defineConfig } from 'tsdown';
import { copyFileSync, readFileSync } from 'node:fs';
import {
  copyThemeStylesheets,
  extractStylexCss,
  stylexCompilePlugin,
} from '../../tooling/build/stylex.ts';

type ExportTarget = string | { import?: string };
const manifest = JSON.parse(readFileSync('package.json', 'utf8')) as {
  exports: Record<string, ExportTarget>;
};

// The export map is the single source of entry points: every JavaScript export
// builds from the matching source file, so a subpath cannot ship without an
// artifact and an artifact cannot exist without a public subpath.
const entry: Record<string, string> = {};
for (const target of Object.values(manifest.exports)) {
  const file = typeof target === 'string' ? undefined : target.import;
  const match = file?.match(/^\.\/dist\/(.+)\.js$/);
  if (match) entry[match[1]] = `src/${match[1]}.ts`;
}

export default defineConfig({
  entry,
  format: 'esm',
  platform: 'neutral',
  outputOptions: { entryFileNames: '[name].js', chunkFileNames: '[name]-[hash].js' },
  dts: true,
  clean: true,
  plugins: [stylexCompilePlugin()],
  // Each compiled token module keeps a bare StyleX runtime import that does
  // nothing. The bare relative imports in the theme files stay: rolldown keeps
  // a bare import of another entry chunk even when that module is pure.
  treeshake: {
    moduleSideEffects: [{ test: /^@stylexjs\/stylex$/, external: true, sideEffects: false }],
  },
  // The generated `<id>.css` hook stylesheets are hand-authored CSS, not StyleX
  // output, so extraction never sees them — they need copying into dist.
  onSuccess: async () => {
    await extractStylexCss('tokens')();
    await copyThemeStylesheets();
    copyFileSync('src/appearance.css', 'dist/appearance.css');
  },
  deps: {
    neverBundle: ['@stylexjs/stylex'],
  },
});
