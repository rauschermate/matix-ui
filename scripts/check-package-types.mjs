import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const attwPackage = path.dirname(require.resolve('@arethetypeswrong/cli/package.json'));
const attw = path.join(
  attwPackage,
  JSON.parse(readFileSync(path.join(attwPackage, 'package.json'), 'utf8')).bin.attw,
);

for (const packageName of ['tokens', 'core', 'components', 'charts']) {
  const packageRoot = path.join(repoRoot, 'packages', packageName);
  const manifest = JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));

  // Stylesheet subpaths have no types to check; attw would report them as
  // resolution failures.
  const stylesheets = Object.entries(manifest.exports)
    .filter(([, target]) => typeof target === 'string' && target.endsWith('.css'))
    .map(([subpath]) => subpath.slice(2));

  execFileSync(
    process.execPath,
    [
      attw,
      '--pack',
      packageRoot,
      '--profile',
      'esm-only',
      '--no-summary',
      '--exclude-entrypoints',
      ...stylesheets,
    ],
    { stdio: 'inherit' },
  );
}
