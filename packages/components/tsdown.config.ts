import { defineConfig } from 'tsdown';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Auto-discover component entry points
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
  minify: true,
  outputOptions: { entryFileNames: '[name].js', chunkFileNames: '[name]-[hash].js' },
  dts: false,
  clean: true,
  external: [
    'react',
    'react-dom',
    '@stylexjs/stylex',
    '@base-ui-components/react',
    '@matix/tokens',
    '@matix/core',
  ],
});
