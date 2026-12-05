import { readFileSync } from 'node:fs';

/** A directory in the consumer's project that holds one kind of copied source. */
export type Target = 'tokens' | 'lib' | 'components' | 'charts';

export const TARGETS: readonly Target[] = ['tokens', 'lib', 'components', 'charts'];

export interface RegistryFile {
  /** Path relative to the target directory, with `/` separators. */
  path: string;
  content: string;
}

export interface RegistryItem {
  name: string;
  target: Target;
  /** Internal modules that `add` pulls in as dependencies, never by name. */
  hidden: boolean;
  files: RegistryFile[];
  registryDependencies: string[];
  /** npm packages the files import. */
  dependencies: string[];
}

export interface AliasTarget {
  target: Target;
  /** File path relative to the target directory, without the extension. */
  path: string;
}

export interface Registry {
  version: string;
  /** Version range for every npm package that an item lists. */
  dependencies: Record<string, string>;
  /** Every `@matixui/*` specifier in the sources, and the file it means. */
  aliases: Record<string, AliasTarget>;
  items: RegistryItem[];
}

export function loadRegistry(): Registry {
  return JSON.parse(readFileSync(new URL('./registry.json', import.meta.url), 'utf8')) as Registry;
}

export function findItem(registry: Registry, name: string): RegistryItem | undefined {
  return registry.items.find((item) => item.name === name);
}

/** The named items and everything they depend on, dependencies first. */
export function resolveItems(registry: Registry, names: string[]): RegistryItem[] {
  const ordered: RegistryItem[] = [];
  const seen = new Set<string>();

  const visit = (name: string, requestedBy?: string) => {
    if (seen.has(name)) return;
    const item = findItem(registry, name);
    if (!item) {
      throw new Error(
        requestedBy
          ? `Registry item "${requestedBy}" depends on "${name}", which does not exist.`
          : `Unknown component "${name}". Run \`matixui list\` to see the names.`,
      );
    }
    seen.add(name);
    for (const dependency of item.registryDependencies) visit(dependency, name);
    ordered.push(item);
  };

  for (const name of names) visit(name);
  return ordered;
}
