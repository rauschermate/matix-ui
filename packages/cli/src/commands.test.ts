import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildRegistry } from './build-registry';
import { add, appearance, diff, init, list, type CommandContext } from './commands';

const registry = buildRegistry(path.resolve(__dirname, '../..'), '0.0.0-test');

function project(): CommandContext & { output: string[] } {
  const cwd = mkdtempSync(path.join(os.tmpdir(), 'matix-cli-commands-'));
  mkdirSync(path.join(cwd, 'src'));
  writeFileSync(path.join(cwd, 'package.json'), '{"name":"consumer"}');
  const output: string[] = [];
  return { cwd, registry, output, log: (message) => output.push(message) };
}

const read = (cwd: string, file: string) => readFileSync(path.join(cwd, file), 'utf8');

describe('init', () => {
  let context: ReturnType<typeof project>;

  beforeAll(async () => {
    context = project();
    await init(context, { install: false });
  }, 30_000);

  it('writes matix.json, the tokens, and the core utilities', () => {
    expect(JSON.parse(read(context.cwd, 'matix.json')).paths.tokens).toBe('src/tokens');
    expect(existsSync(path.join(context.cwd, 'src/tokens/colors.stylex.ts'))).toBe(true);
    expect(read(context.cwd, 'src/lib/matix/animation/styles.ts')).toContain(
      "from '../../../tokens/motion.stylex'",
    );
  });

  it('generates appearance.css from the copied tokens', () => {
    const css = read(context.cwd, 'src/tokens/appearance.css');
    expect(css).toContain('Regenerate: npx matixui appearance');
    expect(css).toMatch(/:root\.dark/);
    expect(css).toMatch(/--x[0-9a-z]+:/);
  });

  it('lists the packages to install when installs are off', () => {
    expect(context.output.join('\n')).toContain('Install these packages: @stylexjs/stylex@^0.19.0');
  });

  it('keeps the existing paths when it runs again', async () => {
    await expect(init(context, { install: false, paths: { tokens: 'elsewhere' } })).rejects.toThrow(
      'already exists',
    );
  });
});

describe('add', () => {
  it('copies a component with its dependencies', async () => {
    const context = project();
    await init(context, { install: false });
    await add(context, ['dialog'], { install: false });

    const dialog = read(context.cwd, 'src/components/ui/dialog/dialog.tsx');
    expect(dialog).toContain("from '../../../lib/matix'");
    expect(dialog).not.toContain('@matixui/');
    expect(existsSync(path.join(context.cwd, 'src/components/ui/_icons/icons.tsx'))).toBe(true);
    expect(context.output.at(-1)).toContain('@base-ui/react@^1.9.0');
  }, 30_000);

  it('keeps local changes unless told to overwrite', async () => {
    const context = project();
    await init(context, { install: false, paths: {} });
    await add(context, ['badge'], { install: false });
    const file = path.join(context.cwd, 'src/components/ui/badge/badge.tsx');
    writeFileSync(file, 'local');

    await add(context, ['badge'], { install: false });
    expect(readFileSync(file, 'utf8')).toBe('local');
    expect(context.output.join('\n')).toContain('Kept 1 files that differ from matixui');

    await add(context, ['badge'], { install: false, overwrite: true });
    expect(readFileSync(file, 'utf8')).not.toBe('local');
  }, 30_000);

  it('writes nothing on a dry run', async () => {
    const context = project();
    await init(context, { install: false, dryRun: true });
    expect(existsSync(path.join(context.cwd, 'matix.json'))).toBe(false);
    expect(existsSync(path.join(context.cwd, 'src/tokens'))).toBe(false);
    expect(context.output.join('\n')).toContain('Would write');
  });

  it('adds every public item with --all', async () => {
    const context = project();
    await init(context, { install: false });
    await add(context, [], { install: false, all: true });
    expect(existsSync(path.join(context.cwd, 'src/components/charts/sankey/sankey.tsx'))).toBe(
      true,
    );
    expect(existsSync(path.join(context.cwd, 'src/components/ui/toast/toast.tsx'))).toBe(true);
  }, 30_000);

  it('refuses unknown and internal names', async () => {
    const context = project();
    await init(context, { install: false });
    await expect(add(context, ['nope'], { install: false })).rejects.toThrow(
      'Unknown component "nope"',
    );
    await expect(add(context, ['components/_utils'], { install: false })).rejects.toThrow(
      'Unknown component',
    );
    await expect(add(context, [], { install: false })).rejects.toThrow('Name at least one');
  }, 30_000);

  it('needs matix.json', async () => {
    await expect(add(project(), ['button'], { install: false })).rejects.toThrow('matixui init');
  });
});

describe('diff', () => {
  it('reports local changes against the registry', async () => {
    const context = project();
    await init(context, { install: false });
    await add(context, ['button'], { install: false });
    expect(diff(context, [])).toBe(0);
    expect(context.output.at(-1)).toContain('Your files match matixui 0.0.0-test');

    const file = path.join(context.cwd, 'src/components/ui/button/button.tsx');
    writeFileSync(file, `${readFileSync(file, 'utf8')}// mine\n`);
    expect(diff(context, ['button'])).toBe(1);
    expect(context.output.join('\n')).toContain('-// mine');
  }, 30_000);
});

describe('appearance', () => {
  it('reports an up-to-date file', async () => {
    const context = project();
    await init(context, { install: false });
    await appearance(context);
    expect(context.output.at(-1)).toContain('src/tokens/appearance.css is up to date.');
  }, 30_000);
});

describe('list', () => {
  it('prints components and charts, not internal items', () => {
    const context = project();
    list(context);
    const output = context.output.join('\n');
    expect(output).toContain('  button');
    expect(output).toContain('  line-chart');
    expect(output).not.toContain('_utils');
    expect(output).not.toContain('  tokens');
  });
});
