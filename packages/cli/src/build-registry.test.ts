import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildRegistry, caretRange } from './build-registry';
import { resolveItems } from './registry';

const packagesRoot = path.resolve(__dirname, '../..');
const registry = buildRegistry(packagesRoot, '0.0.0-test');

describe('buildRegistry', () => {
  it('makes one item per component and chart, plus tokens and core', () => {
    const names = registry.items.map((item) => item.name);
    expect(names).toEqual(
      expect.arrayContaining(['button', 'dialog', 'line-chart', 'tokens', 'core']),
    );
    expect(new Set(names).size).toBe(names.length);
  });

  it('hides internal directories', () => {
    const hidden = registry.items.filter((item) => item.hidden).map((item) => item.name);
    expect(hidden).toEqual(
      expect.arrayContaining([
        'components/_utils',
        'components/_icons',
        'charts/core',
        'charts/internal',
      ]),
    );
    expect(hidden).not.toContain('button');
  });

  it('ships source only: no tests, benchmarks, docs, barrels, or generated appearance.css', () => {
    const paths = registry.items.flatMap((item) => item.files.map((file) => file.path));
    expect(
      paths.filter((file) => /\.(test|bench)\.|\.mdx$|test-utils|test-stylex/.test(file)),
    ).toEqual([]);
    expect(paths).not.toContain('appearance.css');
    expect(paths).toContain('colors.stylex.ts');
    expect(paths).toContain('button/button.tsx');
  });

  it('ships the tokens and core barrels, not the component barrels', () => {
    const barrels = registry.items
      .filter((item) => item.files.some((file) => file.path === 'index.ts'))
      .map((item) => item.name);
    expect(barrels).toEqual(['core']);
    expect(registry.items.find((item) => item.name === 'tokens')!.files).toContainEqual(
      expect.objectContaining({ path: 'index.stylex.ts' }),
    );
  });

  it('marks a barrel as client code when its directory has client modules', () => {
    const file = (name: string, path: string) =>
      registry.items.find((item) => item.name === name)!.files.find((f) => f.path === path)!;
    expect(file('dialog', 'dialog/index.ts').content).toMatch(/^'use client';\n\n/);
    expect(file('card', 'card/index.ts').content).not.toContain('use client');
  });

  it('records internal and npm dependencies from the imports', () => {
    const dialog = registry.items.find((item) => item.name === 'dialog')!;
    expect(dialog.registryDependencies).toEqual(
      expect.arrayContaining(['core', 'tokens', 'components/_icons', 'components/_utils']),
    );
    expect(dialog.dependencies).toEqual(['@base-ui/react', '@stylexjs/stylex']);

    const dataTable = registry.items.find((item) => item.name === 'data-table')!;
    expect(dataTable.registryDependencies).toEqual(
      expect.arrayContaining(['table', 'row-selection']),
    );
    expect(dataTable.dependencies).toContain('@tanstack/react-table');
  });

  it('never lists React, which the consumer already has', () => {
    const npm = registry.items.flatMap((item) => item.dependencies);
    expect(npm).not.toContain('react');
    expect(npm).not.toContain('react-dom');
  });

  it('gives every npm dependency an install range', () => {
    for (const item of registry.items) {
      for (const name of item.dependencies) expect(registry.dependencies[name]).toMatch(/^\^\d/);
    }
  });

  it('maps every @matixui import to a shipped file', () => {
    expect(registry.aliases['@matixui/core']).toEqual({ target: 'lib', path: 'index' });
    expect(registry.aliases['@matixui/tokens/colors.stylex']).toEqual({
      target: 'tokens',
      path: 'colors.stylex',
    });
    for (const alias of Object.values(registry.aliases)) {
      const owner = registry.items.find(
        (item) =>
          item.target === alias.target &&
          item.files.some((file) => file.path.replace(/\.tsx?$/, '') === alias.path),
      );
      expect(owner, alias.path).toBeDefined();
    }
  });

  it('resolves every dependency to an existing item', () => {
    const all = registry.items.map((item) => item.name);
    expect(() => resolveItems(registry, all)).not.toThrow();
  });
});

describe('caretRange', () => {
  it('turns a bounded range into the matching caret range', () => {
    expect(caretRange('>=1.9.0 <2.0.0')).toBe('^1.9.0');
    expect(caretRange('>=0.19.0 <0.20.0')).toBe('^0.19.0');
    expect(caretRange('>=0.0.3 <0.0.4')).toBe('^0.0.3');
  });

  it('keeps a range that no caret range matches', () => {
    expect(caretRange('>=18.2.0 <20.0.0')).toBe('>=18.2.0 <20.0.0');
    expect(caretRange('^1.0.0')).toBe('^1.0.0');
  });
});
