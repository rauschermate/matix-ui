import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
  },
  format: 'esm',
  outputOptions: { entryFileNames: '[name].js', chunkFileNames: '[name]-[hash].js' },
  dts: false,
  clean: true,
  external: ['react', '@stylexjs/stylex', '@matix/tokens', '@matix/core', 'uplot'],
});
