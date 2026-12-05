import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { appearanceCss } from './compile-tokens';
import { unifiedDiff } from './diff';
import { planFiles, type PlannedFile } from './plan';
import {
  CONFIG_FILE,
  defaultConfig,
  install,
  missingDependencies,
  readConfig,
  readPackageJson,
  targetRoots,
  writeConfig,
  type Config,
} from './project';
import { findItem, resolveItems, type Registry, type Target } from './registry';

const DOCS_URL = 'https://github.com/rauschermate/matix-ui/tree/master/packages/cli#readme';

export interface CommandContext {
  cwd: string;
  registry: Registry;
  log: (message: string) => void;
}

interface WriteOptions {
  overwrite?: boolean;
  dryRun?: boolean;
  install?: boolean;
}

type FileStatus = 'created' | 'updated' | 'unchanged' | 'skipped';

function relative(cwd: string, file: string): string {
  return path.relative(cwd, file).split(path.sep).join('/');
}

function requireConfig(cwd: string): Config {
  const config = readConfig(cwd);
  if (!config) throw new Error(`No ${CONFIG_FILE} here. Run \`matixui init\` first.`);
  return config;
}

function writeFiles(context: CommandContext, files: PlannedFile[], options: WriteOptions) {
  const { cwd, registry, log } = context;
  const statuses = new Map<FileStatus, string[]>();
  for (const file of files) {
    let status: FileStatus;
    if (!existsSync(file.path)) status = 'created';
    else if (readFileSync(file.path, 'utf8') === file.content) status = 'unchanged';
    else status = options.overwrite ? 'updated' : 'skipped';

    if ((status === 'created' || status === 'updated') && !options.dryRun) {
      mkdirSync(path.dirname(file.path), { recursive: true });
      writeFileSync(file.path, file.content);
    }
    statuses.set(status, [...(statuses.get(status) ?? []), relative(cwd, file.path)]);
  }

  const verb = options.dryRun ? 'Would write' : 'Wrote';
  const created = [...(statuses.get('created') ?? []), ...(statuses.get('updated') ?? [])];
  if (created.length > 0)
    log(`${verb} ${created.length} files:\n${created.map((f) => `  ${f}`).join('\n')}`);
  const unchanged = statuses.get('unchanged')?.length ?? 0;
  if (unchanged > 0) log(`${unchanged} files are already up to date.`);
  const skipped = statuses.get('skipped') ?? [];
  if (skipped.length > 0) {
    log(
      `Kept ${skipped.length} files that differ from matixui ${registry.version}, because you changed them or an older version wrote them:\n` +
        `${skipped.map((f) => `  ${f}`).join('\n')}\n` +
        'Run `matixui diff` to compare them, or `matixui add --overwrite` to replace them.',
    );
  }
  return statuses;
}

async function addItems(
  context: CommandContext,
  config: Config,
  names: string[],
  options: WriteOptions,
): Promise<void> {
  const { cwd, registry, log } = context;
  const items = resolveItems(registry, names);
  const roots = targetRoots(cwd, config);
  const statuses = writeFiles(context, planFiles(items, registry, roots), options);

  const packages = [...new Set(items.flatMap((item) => item.dependencies))].sort();
  const missing = missingDependencies(cwd, packages);
  if (missing.length > 0) {
    const specs = missing.map((name) => `${name}@${registry.dependencies[name]}`);
    if (options.dryRun || options.install === false)
      log(`Install these packages: ${specs.join(' ')}`);
    else install(cwd, specs);
  }

  const tokensChanged = [
    ...(statuses.get('created') ?? []),
    ...(statuses.get('updated') ?? []),
  ].some((file) => path.resolve(cwd, file).startsWith(roots.tokens + path.sep));
  if (tokensChanged && !options.dryRun) await writeAppearance(context, config);
}

async function writeAppearance(context: CommandContext, config: Config): Promise<void> {
  const tokensRoot = targetRoots(context.cwd, config).tokens;
  const file = path.join(tokensRoot, 'appearance.css');
  const css = await appearanceCss(context.cwd, tokensRoot);
  if (existsSync(file) && readFileSync(file, 'utf8') === css) {
    context.log(`${relative(context.cwd, file)} is up to date.`);
    return;
  }
  writeFileSync(file, css);
  context.log(`Wrote ${relative(context.cwd, file)}.`);
}

export interface InitOptions extends WriteOptions {
  paths?: Partial<Record<Target, string>>;
}

export async function init(context: CommandContext, options: InitOptions = {}): Promise<void> {
  const { cwd, log } = context;
  if (!readPackageJson(cwd)) {
    throw new Error('No package.json here. Run `matixui init` from the root of your project.');
  }

  let config = readConfig(cwd);
  if (config && options.paths && Object.keys(options.paths).length > 0) {
    throw new Error(`${CONFIG_FILE} already exists. Edit it to change the paths.`);
  }
  if (!config) {
    const defaults = defaultConfig(cwd);
    config = { paths: { ...defaults.paths, ...options.paths } };
    if (!options.dryRun) writeConfig(cwd, config);
    log(`${options.dryRun ? 'Would write' : 'Wrote'} ${CONFIG_FILE}.`);
  }

  await addItems(context, config, ['tokens', 'core'], options);

  log(
    [
      '',
      'Next steps:',
      `  1. Set up the StyleX compiler for your bundler: ${DOCS_URL}`,
      `  2. Add components: npx matixui add button dialog`,
      `  3. For a light or dark toggle, import ${config.paths.tokens}/appearance.css once.`,
    ].join('\n'),
  );
}

export async function add(
  context: CommandContext,
  names: string[],
  options: WriteOptions & { all?: boolean } = {},
): Promise<void> {
  const config = requireConfig(context.cwd);
  const requested = options.all
    ? context.registry.items.filter((item) => !item.hidden).map((item) => item.name)
    : names;
  if (requested.length === 0) {
    throw new Error(
      'Name at least one component, for example `matixui add button`, or pass --all.',
    );
  }
  for (const name of requested) {
    const item = findItem(context.registry, name);
    if (!item || item.hidden) {
      throw new Error(`Unknown component "${name}". Run \`matixui list\` to see the names.`);
    }
  }
  await addItems(context, config, requested, options);
}

export function list(context: CommandContext): void {
  const groups: [string, Target][] = [
    ['Components', 'components'],
    ['Charts', 'charts'],
  ];
  for (const [title, target] of groups) {
    const names = context.registry.items
      .filter((item) => item.target === target && !item.hidden)
      .map((item) => item.name);
    context.log(`${title}:\n${names.map((name) => `  ${name}`).join('\n')}\n`);
  }
}

/** Print how local files differ from the registry. Returns the number of changed files. */
export function diff(context: CommandContext, names: string[]): number {
  const { cwd, registry, log } = context;
  const config = requireConfig(cwd);
  const roots = targetRoots(cwd, config);
  const items = names.length > 0 ? resolveItems(registry, names) : registry.items;

  let changed = 0;
  for (const file of planFiles(items, registry, roots)) {
    if (!existsSync(file.path)) continue;
    const patch = unifiedDiff(
      readFileSync(file.path, 'utf8'),
      file.content,
      relative(cwd, file.path),
    );
    if (!patch) continue;
    changed++;
    log(patch);
  }
  log(
    changed === 0
      ? `Your files match matixui ${registry.version}.`
      : `${changed} files differ from matixui ${registry.version}.`,
  );
  return changed;
}

export async function appearance(context: CommandContext): Promise<void> {
  await writeAppearance(context, requireConfig(context.cwd));
}
