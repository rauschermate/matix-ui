import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { TARGETS, type Target } from './registry';

export const CONFIG_FILE = 'matix.json';

export interface Config {
  /** Target directories, relative to the project root. */
  paths: Record<Target, string>;
}

export function defaultConfig(cwd: string): Config {
  const base = existsSync(path.join(cwd, 'src')) ? 'src/' : '';
  return {
    paths: {
      tokens: `${base}tokens`,
      lib: `${base}lib/matix`,
      components: `${base}components/ui`,
      charts: `${base}components/charts`,
    },
  };
}

export function readConfig(cwd: string): Config | null {
  const file = path.join(cwd, CONFIG_FILE);
  if (!existsSync(file)) return null;
  const config = JSON.parse(readFileSync(file, 'utf8')) as Partial<Config>;
  for (const target of TARGETS) {
    if (typeof config.paths?.[target] !== 'string') {
      throw new Error(`${CONFIG_FILE} has no "paths.${target}" entry.`);
    }
  }
  return config as Config;
}

export function writeConfig(cwd: string, config: Config): void {
  writeFileSync(path.join(cwd, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`);
}

export function targetRoots(cwd: string, config: Config): Record<Target, string> {
  return Object.fromEntries(
    TARGETS.map((target) => [target, path.resolve(cwd, config.paths[target])]),
  ) as Record<Target, string>;
}

interface PackageJson {
  name?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

export function readPackageJson(cwd: string): PackageJson | null {
  const file = path.join(cwd, 'package.json');
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as PackageJson) : null;
}

export function missingDependencies(cwd: string, names: string[]): string[] {
  const manifest = readPackageJson(cwd);
  const installed = { ...manifest?.dependencies, ...manifest?.devDependencies };
  return names.filter((name) => !(name in installed));
}

export type PackageManager = 'bun' | 'pnpm' | 'yarn' | 'npm';

const LOCKFILES: [string, PackageManager][] = [
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['package-lock.json', 'npm'],
];

export function detectPackageManager(
  cwd: string,
  userAgent: string | undefined = process.env.npm_config_user_agent,
): PackageManager {
  for (const [lockfile, manager] of LOCKFILES) {
    if (existsSync(path.join(cwd, lockfile))) return manager;
  }
  const fromAgent = userAgent?.split('/')[0];
  return fromAgent === 'bun' || fromAgent === 'pnpm' || fromAgent === 'yarn' ? fromAgent : 'npm';
}

export function installCommand(manager: PackageManager, specs: string[]): [string, string[]] {
  return [manager, [manager === 'npm' ? 'install' : 'add', ...specs]];
}

export function install(cwd: string, specs: string[]): void {
  if (specs.length === 0) return;
  const [command, args] = installCommand(detectPackageManager(cwd), specs);
  console.log(`$ ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) {
    throw new Error(
      `\`${command} ${args.join(' ')}\` failed. Install the packages, then run the command again.`,
    );
  }
}
