import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'animation/keyframes': 'src/animation/keyframes.ts',
    'animation/styles': 'src/animation/styles.ts',
  },
  format: 'esm',
  dts: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    '@stylexjs/stylex',
    '@matix/tokens',
  ],
});
