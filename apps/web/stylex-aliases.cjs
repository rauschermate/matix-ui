const path = require('path');

/**
 * StyleX import aliases shared by BOTH compile passes — the PostCSS plugin
 * (extracts the CSS) and the webpack babel-loader (compiles the JS).
 *
 * The two passes must resolve `@matix/tokens/*.stylex` identically or their
 * outputs disagree: class hashes derive from resolved values, and
 * `defineConsts` can only inline a value the pass managed to resolve. When
 * only PostCSS had these aliases, hook-const references inlined in the CSS
 * pass but not the JS pass — elements ended up with class names no
 * stylesheet defines, so inputs fell back to UA default borders.
 */
module.exports = {
  '@matix/tokens/colors.stylex': [
    path.join(__dirname, '../../packages/tokens/src/colors.stylex.ts'),
  ],
  '@matix/tokens/seeds.stylex': [path.join(__dirname, '../../packages/tokens/src/seeds.stylex.ts')],
  '@matix/tokens/hooks.stylex': [path.join(__dirname, '../../packages/tokens/src/hooks.stylex.ts')],
  '@matix/tokens/spacing.stylex': [
    path.join(__dirname, '../../packages/tokens/src/spacing.stylex.ts'),
  ],
  '@matix/tokens/radii.stylex': [path.join(__dirname, '../../packages/tokens/src/radii.stylex.ts')],
  '@matix/tokens/typography.stylex': [
    path.join(__dirname, '../../packages/tokens/src/typography.stylex.ts'),
  ],
  '@matix/tokens/shadows.stylex': [
    path.join(__dirname, '../../packages/tokens/src/shadows.stylex.ts'),
  ],
  '@matix/tokens/motion.stylex': [
    path.join(__dirname, '../../packages/tokens/src/motion.stylex.ts'),
  ],
  '@matix/tokens/z-index.stylex': [
    path.join(__dirname, '../../packages/tokens/src/z-index.stylex.ts'),
  ],
  '@matix/tokens/charts.stylex': [
    path.join(__dirname, '../../packages/tokens/src/charts.stylex.ts'),
  ],
  '@matix/tokens/surface.stylex': [
    path.join(__dirname, '../../packages/tokens/src/surface.stylex.ts'),
  ],
  '@matix/core/*': [path.join(__dirname, '../../packages/core/src/*')],
};
