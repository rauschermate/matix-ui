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
  // StyleX inlines each token at compile time, and the CSS ships in globals.css.
  // Without this rule, each chunk keeps a bare import per token file. The same
  // holds for the StyleX runtime in a chunk whose styles all resolve at compile time.
  treeshake: {
    moduleSideEffects: [
      { test: /^@matixui\/tokens\/|^@stylexjs\/stylex$/, external: true, sideEffects: false },
    ],
  },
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
