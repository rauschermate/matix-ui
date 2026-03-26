import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'animation/styles': 'src/animation/styles.ts',
  },
  format: 'esm',
  outputOptions: { entryFileNames: '[name].js', chunkFileNames: '[name]-[hash].js' },
  dts: false,
  clean: true,
  external: [
    'react',
    'react-dom',
    '@stylexjs/stylex',
    '@matix/tokens',
    '@matix/tokens/index.stylex',
  ],
});
