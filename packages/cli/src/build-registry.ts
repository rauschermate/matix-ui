import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import type { AliasTarget, Registry, RegistryFile, RegistryItem, Target } from './registry';

interface SourcePackage {
  dir: string;
  target: Target;
  /** One item for the whole package, or one item per top-level directory. */
  item?: string;
  /** The file a bare `@matixui/<package>` import means. */
  entry: string;
}

const PACKAGES: SourcePackage[] = [
  { dir: 'tokens', target: 'tokens', item: 'tokens', entry: 'index.stylex' },
  { dir: 'core', target: 'lib', item: 'core', entry: 'index' },
  { dir: 'components', target: 'components', entry: 'index' },
  { dir: 'charts', target: 'charts', entry: 'index' },
];

const RESOLVE_SUFFIXES = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'];
const IMPORT_SPECIFIER = /\bfrom\s+['"]([^'"]+)['"]|\bimport\s*\(?\s*['"]([^'"]+)['"]/g;
// The consumer already has React. Everything else gets installed with the item.
const PROVIDED = new Set(['react', 'react-dom']);

function isShipped(relative: string): boolean {
  if (!/\.(ts|tsx|css)$/.test(relative)) return false;
  if (/\.(test|bench)\.(ts|tsx)$|\.d\.ts$/.test(relative)) return false;
  // Test helpers. The CLI regenerates appearance.css in the consumer's project,
  // because its variable names hash from the token file paths.
  return !/^(test-utils\.tsx|test-stylex\.ts|appearance\.css)$/.test(relative);
}

function walk(directory: string, root = directory): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(file, root));
    else files.push(path.relative(root, file).split(path.sep).join('/'));
  }
  return files.sort();
}

function resolveFile(base: string): string | null {
  for (const suffix of RESOLVE_SUFFIXES) {
    const file = base + suffix;
    if (existsSync(file) && statSync(file).isFile()) return file;
  }
  return null;
}

function npmPackageName(specifier: string): string {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/**
 * `>=1.9.0 <2.0.0` becomes `^1.9.0`. A space in an install argument breaks
 * under a Windows shell, and the caret form means the same range.
 */
export function caretRange(range: string): string {
  const match = range.match(/^>=(\d+)\.(\d+)\.(\d+) <(\d+)\.(\d+)\.(\d+)$/);
  if (!match) return range;
  const [major, minor, patch, upperMajor, upperMinor, upperPatch] = match.slice(1).map(Number);
  const upper = major > 0 ? [major + 1, 0, 0] : minor > 0 ? [0, minor + 1, 0] : [0, 0, patch + 1];
  const same = upper[0] === upperMajor && upper[1] === upperMinor && upper[2] === upperPatch;
  return same ? `^${major}.${minor}.${patch}` : range;
}

const CLIENT_DIRECTIVE = /^\s*(['"])use client\1;?/;

/**
 * A barrel such as `dialog/index.ts` reads `Dialog.Root` off a client module.
 * On the server that is a client reference with no properties, so the read is
 * `undefined`. The library build marks such an entry as a client module
 * (`preserveClientDirectivesPlugin`); copied source needs the same directive.
 */
function markClientBarrels(item: RegistryItem): void {
  for (const barrel of item.files) {
    if (!/(^|\/)index\.tsx?$/.test(barrel.path) || CLIENT_DIRECTIVE.test(barrel.content)) continue;
    const directory = path.posix.dirname(barrel.path);
    const hasClientSibling = item.files.some(
      (file) =>
        path.posix.dirname(file.path) === directory &&
        /\.tsx?$/.test(file.path) &&
        CLIENT_DIRECTIVE.test(file.content),
    );
    if (hasClientSibling) barrel.content = `'use client';\n\n${barrel.content}`;
  }
}

function importSpecifiers(content: string): string[] {
  return [...content.matchAll(IMPORT_SPECIFIER)].map((match) => match[1] ?? match[2]);
}

/**
 * Build the registry from the package sources in `packagesRoot`. Each source
 * file keeps its `@matixui/*` imports; `add` rewrites them to relative paths for
 * the consumer's directory layout.
 */
export function buildRegistry(packagesRoot: string, version: string): Registry {
  const sources = PACKAGES.map((pkg) => ({ ...pkg, src: path.join(packagesRoot, pkg.dir, 'src') }));
  const items = new Map<string, RegistryItem>();
  const owners = new Map<string, { item: RegistryItem; target: Target; relative: string }>();
  const ranges: Record<string, string> = {};

  for (const pkg of sources) {
    const manifest = JSON.parse(
      readFileSync(path.join(packagesRoot, pkg.dir, 'package.json'), 'utf8'),
    ) as { peerDependencies?: Record<string, string> };
    Object.assign(ranges, manifest.peerDependencies);

    for (const relative of walk(pkg.src)) {
      if (!isShipped(relative)) continue;
      const [first, ...rest] = relative.split('/');
      // Top-level files of a per-directory package are barrels and test setup.
      if (!pkg.item && rest.length === 0) continue;

      const hidden =
        !pkg.item &&
        (first.startsWith('_') ||
          (pkg.target === 'charts' && ['core', 'internal'].includes(first)));
      const name = pkg.item ?? (hidden ? `${pkg.dir}/${first}` : first);
      let item = items.get(name);
      if (!item) {
        item = {
          name,
          target: pkg.target,
          hidden,
          files: [],
          registryDependencies: [],
          dependencies: [],
        };
        items.set(name, item);
      } else if (item.target !== pkg.target) {
        throw new Error(`Two packages both define a registry item named "${name}".`);
      }

      const file: RegistryFile = {
        path: relative,
        content: readFileSync(path.join(pkg.src, relative), 'utf8'),
      };
      item.files.push(file);
      owners.set(path.join(pkg.src, relative), { item, target: pkg.target, relative });
    }
  }

  const aliases: Record<string, AliasTarget> = {};
  const ownerOf = (file: string | null, specifier: string, importer: string) => {
    const owner = file ? owners.get(file) : undefined;
    if (!owner) {
      throw new Error(`${importer} imports "${specifier}", which is not a shipped source file.`);
    }
    return owner;
  };

  for (const [absolute, { item, relative }] of owners) {
    const content = item.files.find((file) => file.path === relative)!.content;
    // Stylesheets only show imports in usage comments. `add` still rewrites
    // those, so the comment names the consumer's own path.
    const isCode = /\.tsx?$/.test(relative);

    for (const specifier of importSpecifiers(content)) {
      if (!isCode && !specifier.startsWith('@matixui/')) continue;
      let owner;
      if (specifier.startsWith('.')) {
        const file = resolveFile(path.resolve(path.dirname(absolute), specifier));
        owner = ownerOf(file, specifier, absolute);
      } else if (specifier.startsWith('@matixui/')) {
        const [, packageDir, ...subpath] = specifier.split('/');
        const source = sources.find((candidate) => candidate.dir === packageDir);
        if (!source) throw new Error(`${absolute} imports unknown package "${specifier}".`);
        const sub = subpath.length > 0 ? subpath.join('/') : source.entry;
        owner = ownerOf(resolveFile(path.join(source.src, sub)), specifier, absolute);
        aliases[specifier] = {
          target: owner.target,
          path: owner.relative.replace(/\.(ts|tsx)$/, ''),
        };
      } else if (specifier.startsWith('node:')) {
        throw new Error(`${absolute} imports "${specifier}", which browsers cannot load.`);
      } else {
        const name = npmPackageName(specifier);
        if (!PROVIDED.has(name) && !item.dependencies.includes(name)) {
          item.dependencies.push(name);
        }
        continue;
      }
      if (owner.item !== item && !item.registryDependencies.includes(owner.item.name)) {
        item.registryDependencies.push(owner.item.name);
      }
    }
  }

  for (const item of items.values()) {
    item.registryDependencies.sort();
    item.dependencies.sort();
    markClientBarrels(item);
  }

  const dependencies: Record<string, string> = {};
  for (const item of items.values()) {
    for (const name of item.dependencies) {
      const range = ranges[name];
      if (!range) throw new Error(`No package declares a peer range for "${name}".`);
      dependencies[name] = caretRange(range);
    }
  }

  return {
    version,
    dependencies: Object.fromEntries(Object.entries(dependencies).sort()),
    aliases: Object.fromEntries(Object.entries(aliases).sort()),
    items: [...items.values()].sort((a, b) => a.name.localeCompare(b.name)),
  };
}
