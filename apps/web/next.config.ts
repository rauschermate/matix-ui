import type { NextConfig } from 'next';
import path from 'path';

const monoRoot = path.resolve(__dirname, '../..');

// eslint-disable-next-line @typescript-eslint/no-require-imports
const StyleXCompilePlugin = require('./stylex-webpack-plugin.cjs');

const nextConfig: NextConfig = {
  output: 'export',
  transpilePackages: ['@matixui/charts', '@matixui/components', '@matixui/core', '@matixui/tokens'],
  outputFileTracingRoot: monoRoot,
  turbopack: {
    root: monoRoot,
  },
  webpack(config) {
    // Keep workspace HMR on source files without adding source-only conditions
    // to the package export maps that npm consumers receive.
    config.resolve.alias = {
      ...config.resolve.alias,
      '@matixui/charts': path.join(monoRoot, 'packages/charts/src'),
      '@matixui/components': path.join(monoRoot, 'packages/components/src'),
      '@matixui/core': path.join(monoRoot, 'packages/core/src'),
      '@matixui/tokens': path.join(monoRoot, 'packages/tokens/src'),
    };

    // Plugin that injects the StyleX Babel plugin into the loader chain for
    // .styles.ts / .stylex.ts files — runs BEFORE Next.js's SWC loader so
    // stylex.create() and stylex.keyframes() are compiled away.
    config.plugins.push(new StyleXCompilePlugin());

    // Webpack only follows require() from .js/.cjs build dependencies, so it
    // never sees what this .ts config loads. Without these, a change to how
    // StyleX resolves tokens keeps serving CSS hashed under the old names.
    if (config.cache && typeof config.cache === 'object' && config.cache.type === 'filesystem') {
      config.cache.buildDependencies = {
        ...config.cache.buildDependencies,
        stylex: [
          path.join(__dirname, 'postcss.config.cjs'),
          path.join(__dirname, 'stylex-webpack-plugin.cjs'),
          path.join(__dirname, 'stylex-aliases.cjs'),
          path.join(monoRoot, 'tooling/build/stylex-resolution.cjs'),
        ],
      };
    }

    return config;
  },
};

export default nextConfig;
