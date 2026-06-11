import { defineConfig } from 'vitest/config';
import { stylexPlugin } from './vitest.stylex-plugin';

export default defineConfig({
  plugins: [stylexPlugin()],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['packages/*/src/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
    css: true,
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.{ts,tsx}'],
      exclude: [
        '**/*.test.{ts,tsx}',
        '**/*.bench.{ts,tsx}',
        '**/*.mdx',
        '**/index.ts',
      ],
      thresholds: {
        statements: 90,
        branches: 90,
        functions: 90,
        lines: 90,
      },
    },
    benchmark: {
      include: ['packages/*/src/**/*.bench.{ts,tsx}'],
    },
  },
});
