import path from 'node:path';
import type { Registry, RegistryItem, Target } from './registry';

const MATIX_SPECIFIER = /(\bfrom\s+|\bimport\s*\(?\s*)(['"])(@matixui\/[^'"]+)\2/g;

/**
 * Rewrite `@matixui/*` imports to relative paths. Relative imports need no
 * bundler or tsconfig alias, and StyleX resolves them on its own, so each
 * token file hashes to one set of variable names everywhere it is imported.
 */
export function rewriteImports(
  content: string,
  file: string,
  registry: Registry,
  roots: Record<Target, string>,
): string {
  return content.replace(
    MATIX_SPECIFIER,
    (_match, prefix: string, quote: string, specifier: string) => {
      const alias = registry.aliases[specifier];
      if (!alias) throw new Error(`The registry has no file for "${specifier}".`);
      const target = path.join(roots[alias.target], alias.path);
      let relative = path.relative(path.dirname(file), target).split(path.sep).join('/');
      relative = relative.replace(/\/index$/, '');
      if (!relative.startsWith('.')) relative = `./${relative}`;
      return `${prefix}${quote}${relative}${quote}`;
    },
  );
}

export interface PlannedFile {
  item: string;
  /** Absolute destination path. */
  path: string;
  content: string;
}

export function planFiles(
  items: RegistryItem[],
  registry: Registry,
  roots: Record<Target, string>,
): PlannedFile[] {
  return items.flatMap((item) =>
    item.files.map((file) => {
      const destination = path.join(roots[item.target], file.path);
      return {
        item: item.name,
        path: destination,
        content: rewriteImports(file.content, destination, registry, roots),
      };
    }),
  );
}
