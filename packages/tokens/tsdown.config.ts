import { defineConfig } from 'tsdown';
import {
  copyThemeStylesheets,
  extractStylexCss,
  stylexCompilePlugin,
} from '../../tooling/build/stylex.ts';

export default defineConfig({
  entry: {
    'index.stylex': 'src/index.stylex.ts',
    'colors.stylex': 'src/colors.stylex.ts',
    'motion.stylex': 'src/motion.stylex.ts',
    'shadows.stylex': 'src/shadows.stylex.ts',
    'spacing.stylex': 'src/spacing.stylex.ts',
    'radii.stylex': 'src/radii.stylex.ts',
    'typography.stylex': 'src/typography.stylex.ts',
    'z-index.stylex': 'src/z-index.stylex.ts',
    'surface.stylex': 'src/surface.stylex.ts',
    'charts.stylex': 'src/charts.stylex.ts',
    'base-palette': 'src/base-palette.ts',
    'themes/types': 'src/themes/types.ts',
    'themes/modern': 'src/themes/modern.ts',
    'themes/liquid-glass': 'src/themes/liquid-glass.ts',
    'themes/skeuomorphic': 'src/themes/skeuomorphic.ts',
    'themes/claymorphic': 'src/themes/claymorphic.ts',
    'themes/high-contrast': 'src/themes/high-contrast.ts',
    'themes/density-compact': 'src/themes/density-compact.ts',
    'themes/density-comfortable': 'src/themes/density-comfortable.ts',
    // Generated `createTheme` overrides — the half of a theme that static CSS
    // can't express. Their StyleX output lands in dist/globals.css via the
    // tokens source glob; these entries emit the modules that reference it.
    'themes/modern.theme': 'src/themes/modern.theme.ts',
    'themes/liquid-glass.theme': 'src/themes/liquid-glass.theme.ts',
    'themes/skeuomorphic.theme': 'src/themes/skeuomorphic.theme.ts',
    'themes/claymorphic.theme': 'src/themes/claymorphic.theme.ts',
  },
  format: 'esm',
  platform: 'neutral',
  outputOptions: { entryFileNames: '[name].js', chunkFileNames: '[name]-[hash].js' },
  dts: true,
  clean: true,
  plugins: [stylexCompilePlugin()],
  // The generated `<id>.css` hook stylesheets are hand-authored CSS, not StyleX
  // output, so extraction never sees them — they need copying into dist.
  onSuccess: async () => {
    await extractStylexCss('tokens')();
    await copyThemeStylesheets();
  },
  deps: {
    neverBundle: ['@stylexjs/stylex'],
  },
});
