import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'tsdown';
import { buildRegistry } from './src/build-registry.ts';
import manifest from './package.json' with { type: 'json' };

export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: 'esm',
  platform: 'node',
  outputOptions: { entryFileNames: '[name].js' },
  dts: false,
  clean: true,
  onSuccess: () => {
    const registry = buildRegistry(fileURLToPath(new URL('..', import.meta.url)), manifest.version);
    writeFileSync('dist/registry.json', JSON.stringify(registry));
  },
});
