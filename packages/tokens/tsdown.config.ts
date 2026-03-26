import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    'index.stylex': 'src/index.stylex.ts',
  },
  format: 'esm',
  outputOptions: { entryFileNames: '[name].js', chunkFileNames: '[name]-[hash].js' },
  dts: false,
  clean: true,
  external: ['@stylexjs/stylex'],
});
