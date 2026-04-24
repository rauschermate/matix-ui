import type { NextConfig } from 'next';
import path from 'path';

const monoRoot = path.resolve(__dirname, '../..');

// eslint-disable-next-line @typescript-eslint/no-require-imports
const StyleXCompilePlugin = require('./stylex-webpack-plugin.cjs');

const nextConfig: NextConfig = {
  transpilePackages: ['@matix/components', '@matix/core', '@matix/tokens'],
  outputFileTracingRoot: monoRoot,
  turbopack: {
    root: monoRoot,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  webpack(config) {
    // Use "development" export condition so workspace packages resolve to source .ts files
    config.resolve.conditionNames = ['development', 'import', 'require', 'default'];

    // Plugin that injects the StyleX Babel plugin into the loader chain for
    // .styles.ts / .stylex.ts files — runs BEFORE Next.js's SWC loader so
    // stylex.create() and stylex.keyframes() are compiled away.
    config.plugins.push(new StyleXCompilePlugin());

    return config;
  },
};

export default nextConfig;
