import { defineConfig } from 'tsdown';
import {
  extractStylexCss,
  preserveClientDirectivesPlugin,
  stylexCompilePlugin,
} from '../../tooling/build/stylex.ts';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'animation/keyframes': 'src/animation/keyframes.stylex.ts',
    'animation/styles': 'src/animation/styles.ts',
  },
  format: 'esm',
  platform: 'neutral',
  outputOptions: { entryFileNames: '[name].js', chunkFileNames: '[name]-[hash].js' },
  dts: true,
  clean: true,
  plugins: [stylexCompilePlugin(), preserveClientDirectivesPlugin()],
  onSuccess: extractStylexCss('core'),
  deps: {
    neverBundle: [
      'react',
      'react-dom',
      '@stylexjs/stylex',
      '@matixui/tokens',
      '@matixui/tokens/index.stylex',
    ],
  },
});
