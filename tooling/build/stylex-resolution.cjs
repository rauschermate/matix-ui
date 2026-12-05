const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '../..');
const packagesRoot = path.join(repoRoot, 'packages');
const tokensSrc = path.join(packagesRoot, 'tokens/src');
const CODE_EXTENSIONS = ['', '.ts', '.tsx', '.js', '.mjs', '.cjs', '.jsx'];

const packageNames = new Map();
function packageName(packageDir) {
  if (!packageNames.has(packageDir)) {
    const manifest = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'));
    packageNames.set(packageDir, manifest.name);
  }
  return packageNames.get(packageDir);
}

/**
 * Every `@matixui/tokens/<name>.stylex` import maps to its source file. Derived
 * from the directory so a new token file cannot be forgotten here.
 */
const tokenAliases = Object.fromEntries(
  fs
    .readdirSync(tokensSrc)
    .filter((file) => file.endsWith('.stylex.ts'))
    .map((file) => [
      `@matixui/tokens/${file.slice(0, -'.ts'.length)}`,
      [path.join(tokensSrc, file)],
    ]),
);

const aliases = {
  ...tokenAliases,
  '@matixui/core/*': [path.join(packagesRoot, 'core/src/*')],
};

function aliasTargets(importPath, aliasMap) {
  const targets = [];
  for (const [alias, values] of Object.entries(aliasMap ?? {})) {
    if (alias.includes('*')) {
      const [before, after] = alias.split('*');
      if (importPath.startsWith(before) && importPath.endsWith(after)) {
        const wildcard = importPath.slice(before.length, importPath.length - after.length);
        targets.push(...values.map((value) => value.split('*').join(wildcard)));
      }
    } else if (alias === importPath) {
      targets.push(...values);
    }
  }
  return targets;
}

function existingFile(candidate) {
  for (const extension of CODE_EXTENSIONS) {
    const file = candidate + extension;
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
  }
  return null;
}

/**
 * StyleX's built-in `commonJS` resolver tries the bare specifier before any
 * alias, so `@matixui/tokens/spacing.stylex` lands on `dist/spacing.stylex.js`
 * whenever tokens are already built and on `src/spacing.stylex.ts` when they
 * are not. Variable names hash from that path, so the result depended on build
 * order. This resolver only knows relative paths and aliases.
 */
function filePathResolver(importPath, sourceFilePath, aliasMap) {
  const candidates = importPath.startsWith('.')
    ? [path.resolve(path.dirname(sourceFilePath), importPath)]
    : aliasTargets(importPath, aliasMap);
  for (const candidate of candidates) {
    const file = existingFile(candidate);
    if (file) return file;
  }
  return null;
}

/**
 * Hash every workspace source file under the path it is published at. A
 * consumer's StyleX compiler resolves `@matixui/tokens/colors.stylex` to
 * `node_modules/@matixui/tokens/dist/colors.stylex.js` and hashes
 * `@matixui/tokens:dist/colors.stylex.js`; the library must produce the same
 * variable names or the consumer's `createTheme` targets nothing.
 */
function getCanonicalFilePath(filePath) {
  const relative = path.relative(packagesRoot, filePath);
  const [pkg, dir, ...rest] = relative.split(path.sep);
  if (!relative.startsWith('..') && dir === 'src' && rest.length > 0) {
    const published = rest.join('/').replace(/\.(ts|tsx|mts|cts)$/, '.js');
    return `${packageName(path.join(packagesRoot, pkg))}:dist/${published}`;
  }
  return path.relative(repoRoot, filePath).split(path.sep).join('/');
}

const moduleResolution = { type: 'custom', filePathResolver, getCanonicalFilePath };

module.exports = { repoRoot, packagesRoot, aliases, tokenAliases, moduleResolution };
