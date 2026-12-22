/**
 * Picks the target files (tests or benchmarks) whose import graph reaches a
 * changed file. Every rule fails closed: when the scanner cannot prove that a
 * target is unaffected, the target runs.
 *
 * - A relative import resolves against the tracked files.
 * - An `@matixui/<pkg>/<subpath>` import resolves through that package's
 *   `exports` map, from `./dist/<x>.js` back to `src/<x>.ts(x)`, so a change
 *   in another package reaches only the files that import the changed module.
 * - Other bare imports are dependencies; `bun.lock` covers them.
 * - A file that reads the file system (`node:fs`) can depend on any file, so a
 *   target that reaches it runs whenever a package file changes. A reader can
 *   declare narrower inputs through `rules.readsOf`.
 * - A file with an import the scanner cannot follow (`require`, a computed
 *   `import()`, `import.meta.glob`) or a relative import it cannot resolve
 *   makes every target that reaches it run.
 * - A change to a package's own config (package.json, tsdown, tsconfig) counts as a
 *   change to every source file of that package.
 */

import path from 'node:path';

// Over-matches on purpose: a `from '…'` inside a comment only adds an edge.
// `require.resolve` counts because tests read the styles file it names.
const IMPORT_SPECIFIER =
  /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\.resolve\s*\(\s*)['"]([^'"]+)['"]/g;
const UNFOLLOWABLE_IMPORT = /\brequire\s*\(|\bimport\s*\(\s*[^'"\s]|\bimport\.meta\.glob/;
const READS_FILE_SYSTEM = /['"](node:)?fs(\/promises)?['"]/;
const SOURCE_EXTENSIONS = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'];
const DOCS_FILE = /\.(md|mdx)$/;

/** Files that no package test, benchmark or packed consumer reads. */
export const PACKAGE_IRRELEVANT = [
  /^apps\//,
  /^skills\//,
  /^docs\//,
  /^\.changeset\//,
  /^\.claude\//,
  /\.mdx?$/,
];

// Repo tooling that runs outside vitest and outside the package build.
const TEST_IRRELEVANT = [
  ...PACKAGE_IRRELEVANT,
  /^scripts\/(?!affected-files\.mjs$|ci-scope\.mjs$)/,
  /^\.github\/workflows\/release\.yml$/,
  /^(LICENSE|\.gitignore|\.oxfmtrc\.json|\.prettierignore)$/,
];

/**
 * True for a file outside packages/ that can change every result. An unknown
 * file counts as shared, so a new root config runs everything.
 */
export function isSharedInput(file) {
  return !file.startsWith('packages/') && !TEST_IRRELEVANT.some((pattern) => pattern.test(file));
}

export function packageOf(file) {
  return file.match(/^packages\/([^/]+)\//)?.[1];
}

function firstTracked(base, trackedFiles) {
  return SOURCE_EXTENSIONS.map((ext) => base + ext).find((file) => trackedFiles.has(file));
}

function exportTarget(entry) {
  if (typeof entry === 'string') return entry;
  return entry?.import ?? entry?.default;
}

/** Maps `@matixui/<name>` to its package directory and `exports` map. */
function readWorkspacePackages(trackedFiles, readSource) {
  const packages = new Map();
  for (const file of trackedFiles) {
    if (!/^packages\/[^/]+\/package\.json$/.test(file)) continue;
    const manifest = JSON.parse(readSource(file));
    packages.set(manifest.name, { dir: path.posix.dirname(file), exports: manifest.exports ?? {} });
  }
  return packages;
}

function createResolver(trackedFiles, readSource) {
  const packages = readWorkspacePackages(trackedFiles, readSource);
  const names = [...packages.keys()].sort((a, b) => b.length - a.length);

  /** A file path, `null` for an external dependency, `undefined` when unknown. */
  return function resolve(fromFile, specifier) {
    if (specifier.startsWith('.')) {
      const base = path.posix.join(path.posix.dirname(fromFile), specifier.replace(/\.js$/, ''));
      return firstTracked(base, trackedFiles);
    }
    const name = names.find((n) => specifier === n || specifier.startsWith(`${n}/`));
    if (name === undefined) return null;
    const { dir, exports } = packages.get(name);
    const subpath = `.${specifier.slice(name.length)}`;
    const target = exportTarget(exports[subpath]);
    if (typeof target !== 'string') return undefined;
    if (!target.startsWith('./dist/'))
      return firstTracked(path.posix.join(dir, target), trackedFiles);
    const inSrc = path.posix.join(dir, 'src', target.slice('./dist/'.length));
    return (
      firstTracked(inSrc.replace(/\.js$/, ''), trackedFiles) ?? firstTracked(inSrc, trackedFiles)
    );
  };
}

/**
 * @param {string[]} targets       test or bench files
 * @param {string[]} changedFiles  files the diff touches, renames listed on both sides
 * @param {Set<string>} trackedFiles
 * @param {(file: string) => string} readSource
 * @param {object} rules
 * @param {(file: string) => boolean} rules.isShared   a change here runs every target
 * @param {(reader: string, target: string) => string[] | undefined} [rules.readsOf]
 *   the path prefixes a file-system reader reads when `target` runs it;
 *   `undefined` means any package file
 * @returns {string[]} the affected targets, sorted
 */
export function affectedFiles(targets, changedFiles, trackedFiles, readSource, rules) {
  const all = [...targets].sort();
  if (changedFiles.some(rules.isShared)) return all;

  const isPackageConfig = (file) =>
    /^packages\/[^/]+\/(?!src\/)/.test(file) && !DOCS_FILE.test(file);
  const changed = new Set(changedFiles);
  const configChanged = new Set(changedFiles.filter(isPackageConfig).map(packageOf));
  const packageFileChanged = changedFiles.some((file) => file.startsWith('packages/'));

  const resolve = createResolver(trackedFiles, readSource);
  const edges = new Map();
  /** The files a file imports, or `undefined` when the scanner cannot tell. */
  function importsOf(file) {
    if (edges.has(file)) return edges.get(file);
    const source = readSource(file);
    let result = [];
    if (UNFOLLOWABLE_IMPORT.test(source)) {
      result = undefined;
    } else {
      for (const match of source.matchAll(IMPORT_SPECIFIER)) {
        const resolved = resolve(file, match[1]);
        if (resolved === undefined) {
          result = undefined;
          break;
        }
        if (resolved !== null) result.push(resolved);
      }
    }
    edges.set(file, result);
    return result;
  }

  function hit(file, target) {
    if (changed.has(file) || configChanged.has(packageOf(file))) return true;
    if (!packageFileChanged || !READS_FILE_SYSTEM.test(readSource(file))) return false;
    const prefixes = rules.readsOf?.(file, target);
    if (prefixes === undefined) return true;
    return changedFiles.some((changedFile) =>
      prefixes.some((prefix) => changedFile.startsWith(prefix)),
    );
  }

  return all.filter((target) => {
    const seen = new Set();
    const queue = [target];
    while (queue.length > 0) {
      const file = queue.pop();
      if (seen.has(file)) continue;
      seen.add(file);
      if (hit(file, target)) return true;
      const next = importsOf(file);
      if (next === undefined) return true;
      queue.push(...next);
    }
    return false;
  });
}
