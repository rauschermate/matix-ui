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
    '@matix/core': { target: 'lib', path: 'index' },
    '@matix/core/animation/styles': { target: 'lib', path: 'animation/styles' },
    '@matix/tokens/colors.stylex': { target: 'tokens', path: 'colors.stylex' },
  },
  items: [],
};

describe('rewriteImports', () => {
  it('turns @matix imports into relative paths', () => {
    const source = [
      "import { useMatixConfig } from '@matix/core';",
      "import { animationStyles } from '@matix/core/animation/styles';",
      'import { colors } from "@matix/tokens/colors.stylex";',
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
        "export { colors } from '@matix/tokens/colors.stylex';",
        '/app/src/tokens/index.ts',
        registry,
        roots,
      ),
    ).toBe("export { colors } from './colors.stylex';");
  });

  it('rewrites dynamic and side-effect imports', () => {
    const source = "import('@matix/core');\nimport '@matix/tokens/colors.stylex';";
    expect(rewriteImports(source, '/app/src/lib/matix/hooks/x.ts', registry, roots)).toBe(
      "import('..');\nimport '../../../tokens/colors.stylex';",
    );
  });

  it('fails on a @matix import that the registry does not know', () => {
    expect(() =>
      rewriteImports("import { x } from '@matix/unknown';", '/app/src/a.ts', registry, roots),
    ).toThrow('@matix/unknown');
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
          content: "import { colors } from '@matix/tokens/colors.stylex';",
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
