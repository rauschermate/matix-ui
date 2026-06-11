const path = require('path');

const monoRoot = path.resolve(__dirname, '../..');
const STYLEX_FILE_RE = /(\.styles|\.stylex|\/styles|\/keyframes\.stylex)\.tsx?$/;

/**
 * Webpack plugin that injects the StyleX Babel plugin into the loader chain
 * for .styles.ts / .stylex.ts files in workspace packages.
 *
 * This runs BEFORE Next.js's SWC loader so that stylex.create() and
 * stylex.keyframes() calls are compiled away at build time.
 */
class StyleXCompilePlugin {
  apply(compiler) {
    const stylexRule = {
      test: STYLEX_FILE_RE,
      include: [
        path.resolve(monoRoot, 'packages'),
        path.resolve(monoRoot, 'node_modules/@matix'),
        path.resolve(__dirname, 'src'),
      ],
      enforce: 'pre',
      use: [
        {
          loader: require.resolve('babel-loader'),
          options: {
            babelrc: false,
            configFile: false,
            presets: [require.resolve('@babel/preset-typescript')],
            plugins: [
              [
                require.resolve('@stylexjs/babel-plugin'),
                {
                  dev: process.env.NODE_ENV !== 'production',
                  runtimeInjection: false,
                  genConditionalClasses: true,
                  treeshakeCompensation: true,
                  unstable_moduleResolution: {
                    type: 'commonJS',
                    rootDir: monoRoot,
                  },
                },
              ],
            ],
          },
        },
      ],
    };

    compiler.options.module.rules.unshift(stylexRule);
  }
}

module.exports = StyleXCompilePlugin;
