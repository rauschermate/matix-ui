import { describe, expect, it } from 'vitest';
import { planFiles, rewriteImports } from './plan';
import type { Registry, RegistryItem, Target } from './registry';

const roots: Record<Target, string> = {
  tokens: '/app/src/tokens',
  lib: '/app/src/lib/matix',
  components: '/app/src/components/ui',
  charts: '/app/src/components/charts',
};

const registry: Registry = {
  version: '0.0.0',
  dependencies: {},
  aliases: {
    '@matixui/core': { target: 'lib', path: 'index' },
    '@matixui/core/animation/styles': { target: 'lib', path: 'animation/styles' },
    '@matixui/tokens/colors.stylex': { target: 'tokens', path: 'colors.stylex' },
  },
  items: [],
};

describe('rewriteImports', () => {
  it('turns @matixui imports into relative paths', () => {
    const source = [
      "import { useMatixConfig } from '@matixui/core';",
      "import { animationStyles } from '@matixui/core/animation/styles';",
      'import { colors } from "@matixui/tokens/colors.stylex";',
      "import { cx } from '../_utils/cx';",
    ].join('\n');

    expect(
      rewriteImports(source, '/app/src/components/ui/dialog/dialog.tsx', registry, roots),
    ).toBe(
      [
        "import { useMatixConfig } from '../../../lib/matix';",
        "import { animationStyles } from '../../../lib/matix/animation/styles';",
        'import { colors } from "../../../tokens/colors.stylex";',
        "import { cx } from '../_utils/cx';",
      ].join('\n'),
    );
  });

  it('prefixes a path in the same directory with ./', () => {
    expect(
      rewriteImports(
        "export { colors } from '@matixui/tokens/colors.stylex';",
        '/app/src/tokens/index.ts',
        registry,
        roots,
      ),
    ).toBe("export { colors } from './colors.stylex';");
  });

  it('rewrites dynamic and side-effect imports', () => {
    const source = "import('@matixui/core');\nimport '@matixui/tokens/colors.stylex';";
    expect(rewriteImports(source, '/app/src/lib/matix/hooks/x.ts', registry, roots)).toBe(
      "import('..');\nimport '../../../tokens/colors.stylex';",
    );
  });

  it('fails on a @matixui import that the registry does not know', () => {
    expect(() =>
      rewriteImports("import { x } from '@matixui/unknown';", '/app/src/a.ts', registry, roots),
    ).toThrow('@matixui/unknown');
  });
});

describe('planFiles', () => {
  it('places each file under its target directory', () => {
    const item: RegistryItem = {
      name: 'badge',
      target: 'components',
      hidden: false,
      files: [
        {
          path: 'badge/badge.tsx',
          content: "import { colors } from '@matixui/tokens/colors.stylex';",
        },
      ],
      registryDependencies: [],
      dependencies: [],
    };
    expect(planFiles([item], registry, roots)).toEqual([
      {
        item: 'badge',
        path: '/app/src/components/ui/badge/badge.tsx',
        content: "import { colors } from '../../../tokens/colors.stylex';",
      },
    ]);
  });
});
