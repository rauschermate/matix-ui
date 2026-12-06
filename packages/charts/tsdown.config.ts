import { defineConfig } from 'tsdown';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  extractStylexCss,
  preserveClientDirectivesPlugin,
  stylexCompilePlugin,
} from '../../tooling/build/stylex.ts';

// Auto-discover chart entry points (same pattern as @matixui/components)
const srcDir = 'src';
const entry: Record<string, string> = {
  index: 'src/index.ts',
};

for (const name of readdirSync(srcDir)) {
  const dir = join(srcDir, name);
  if (statSync(dir).isDirectory()) {
    const indexPath = join(dir, 'index.ts');
    try {
      statSync(indexPath);
      entry[`${name}/index`] = indexPath;
    } catch {
      // skip directories without index.ts
    }
  }
}

export default defineConfig({
  entry,
  format: 'esm',
  platform: 'neutral',
  minify: true,
  outputOptions: { entryFileNames: '[name].js', chunkFileNames: '[name]-[hash].js' },
  dts: true,
  clean: true,
  plugins: [stylexCompilePlugin(), preserveClientDirectivesPlugin()],
  // StyleX inlines each token at compile time, and the CSS ships in globals.css.
  // Without this rule, each chunk keeps a bare import per token file. The same
  // holds for the StyleX runtime in a chunk whose styles all resolve at compile time.
  treeshake: {
    moduleSideEffects: [
      { test: /^@matixui\/tokens\/|^@stylexjs\/stylex$/, external: true, sideEffects: false },
    ],
  },
  onSuccess: extractStylexCss('charts'),
  deps: {
    neverBundle: ['react', 'react-dom', '@stylexjs/stylex', '@matixui/tokens', '@matixui/core'],
  },
});
