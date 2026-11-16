import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  defaultConfig,
  detectPackageManager,
  installCommand,
  missingDependencies,
  readConfig,
  targetRoots,
  writeConfig,
} from './project';

const tempDir = () => mkdtempSync(path.join(os.tmpdir(), 'matix-cli-project-'));

describe('config', () => {
  it('defaults to src/ when the project has one', () => {
    const cwd = tempDir();
    expect(defaultConfig(cwd).paths.components).toBe('components/ui');
    mkdirSync(path.join(cwd, 'src'));
    expect(defaultConfig(cwd).paths).toEqual({
      tokens: 'src/tokens',
      lib: 'src/lib/matix',
      components: 'src/components/ui',
      charts: 'src/components/charts',
    });
  });

  it('round-trips matix.json and resolves the target directories', () => {
    const cwd = tempDir();
    expect(readConfig(cwd)).toBeNull();
    const config = defaultConfig(cwd);
    writeConfig(cwd, config);
    expect(readConfig(cwd)).toEqual(config);
    expect(targetRoots(cwd, config).tokens).toBe(path.join(cwd, 'tokens'));
  });

  it('rejects a matix.json without every path', () => {
    const cwd = tempDir();
    writeFileSync(path.join(cwd, 'matix.json'), '{"paths":{"tokens":"t"}}');
    expect(() => readConfig(cwd)).toThrow('paths.lib');
  });
});

describe('package manager', () => {
  it('follows the lockfile', () => {
    const cwd = tempDir();
    writeFileSync(path.join(cwd, 'pnpm-lock.yaml'), '');
    expect(detectPackageManager(cwd, 'bun/1.3.0')).toBe('pnpm');
  });

  it('falls back to the runner, then to npm', () => {
    const cwd = tempDir();
    expect(detectPackageManager(cwd, 'bun/1.3.0 npm/? node/v24')).toBe('bun');
    expect(detectPackageManager(cwd, 'yarn/4.0.0')).toBe('yarn');
    expect(detectPackageManager(cwd, '')).toBe('npm');
  });

  it('builds the install command', () => {
    expect(installCommand('npm', ['a@^1.0.0'])).toEqual(['npm', ['install', 'a@^1.0.0']]);
    expect(installCommand('bun', ['a@^1.0.0'])).toEqual(['bun', ['add', 'a@^1.0.0']]);
  });

  it('lists only the packages the project does not have', () => {
    const cwd = tempDir();
    writeFileSync(
      path.join(cwd, 'package.json'),
      JSON.stringify({ dependencies: { a: '1' }, devDependencies: { b: '1' } }),
    );
    expect(missingDependencies(cwd, ['a', 'b', 'c'])).toEqual(['c']);
  });
});
