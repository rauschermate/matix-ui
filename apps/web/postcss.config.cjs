const path = require('path');

module.exports = {
  plugins: {
    '@stylexjs/postcss-plugin': {
      include: [
        path.join(__dirname, '../../packages/tokens/src/**/*.stylex.ts'),
        path.join(__dirname, '../../packages/core/src/**/*.{ts,tsx}'),
        path.join(__dirname, '../../packages/components/src/**/*.{ts,tsx}'),
        path.join(__dirname, '../../packages/charts/src/**/*.{ts,tsx}'),
        path.join(__dirname, 'src/**/*.{ts,tsx}'),
      ],
      useCSSLayers: false,
      babelConfig: {
        plugins: [
          [
            '@stylexjs/babel-plugin',
            {
              dev: process.env.NODE_ENV !== 'production',
              aliases: {
                '@matix/tokens/colors.stylex': [
                  path.join(__dirname, '../../packages/tokens/src/colors.stylex.ts'),
                ],
                '@matix/tokens/seeds.stylex': [
                  path.join(__dirname, '../../packages/tokens/src/seeds.stylex.ts'),
                ],
                '@matix/tokens/hooks.stylex': [
                  path.join(__dirname, '../../packages/tokens/src/hooks.stylex.ts'),
                ],
                '@matix/tokens/spacing.stylex': [
                  path.join(__dirname, '../../packages/tokens/src/spacing.stylex.ts'),
                ],
                '@matix/tokens/radii.stylex': [
                  path.join(__dirname, '../../packages/tokens/src/radii.stylex.ts'),
                ],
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
                '@matix/core/*': [path.join(__dirname, '../../packages/core/src/*')],
              },
              unstable_moduleResolution: {
                type: 'commonJS',
                rootDir: path.join(__dirname, '../..'),
              },
            },
          ],
        ],
        presets: ['@babel/preset-typescript'],
      },
    },
  },
};
