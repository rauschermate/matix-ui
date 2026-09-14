const path = require('path');
const stylexAliases = require('./stylex-aliases.cjs');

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
              aliases: stylexAliases,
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
