import type { NextConfig } from 'next';
import path from 'path';

const monoRoot = path.resolve(__dirname, '../..');

// eslint-disable-next-line @typescript-eslint/no-require-imports
const StyleXCompilePlugin = require('./stylex-webpack-plugin.cjs');

const nextConfig: NextConfig = {
  transpilePackages: ['@matix/charts', '@matix/components', '@matix/core', '@matix/tokens'],
  outputFileTracingRoot: monoRoot,
  turbopack: {
    root: monoRoot,
  },
  webpack(config) {
    // Keep workspace HMR on source files without adding source-only conditions
    // to the package export maps that npm consumers receive.
    config.resolve.alias = {
      ...config.resolve.alias,
      '@matix/charts': path.join(monoRoot, 'packages/charts/src'),
      '@matix/components': path.join(monoRoot, 'packages/components/src'),
      '@matix/core': path.join(monoRoot, 'packages/core/src'),
      '@matix/tokens': path.join(monoRoot, 'packages/tokens/src'),
    };

    // Plugin that injects the StyleX Babel plugin into the loader chain for
    // .styles.ts / .stylex.ts files — runs BEFORE Next.js's SWC loader so
    // stylex.create() and stylex.keyframes() are compiled away.
    config.plugins.push(new StyleXCompilePlugin());

    return config;
  },
};

export default nextConfig;
