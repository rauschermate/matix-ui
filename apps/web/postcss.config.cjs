const path = require('path');

module.exports = {
  plugins: {
    '@stylexjs/postcss-plugin': {
      include: [
        path.join(__dirname, 'src/**/*.{ts,tsx}'),
        path.join(__dirname, '../../packages/*/src/**/*.{ts,tsx}'),
      ],
      useCSSLayers: false,
      babelConfig: {
        plugins: [
          [
            '@stylexjs/babel-plugin',
            {
              dev: process.env.NODE_ENV !== 'production',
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
