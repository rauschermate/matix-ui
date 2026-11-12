import { defineConfig } from 'vitest/config';
import { stylexPlugin } from './vitest.stylex-plugin.ts';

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
        '**/*.d.ts',
        '**/test-utils.tsx',
        // Data, not logic: token definitions compile away; theme files are
        // static ThemeDefinition objects consumed by the docs site.
        '**/*.stylex.ts',
        'packages/tokens/src/themes/**',
        'packages/core/src/utils/types.ts',
      ],
      thresholds: {
        statements: 90,
        // Ratchet: actual is ~86%, spread across popup/overlay edge branches.
        // Raise toward 90 as tests are added — never lower.
        branches: 85,
        functions: 90,
        lines: 90,
      },
    },
    benchmark: {
      include: ['packages/*/src/**/*.bench.{ts,tsx}'],
    },
  },
});
