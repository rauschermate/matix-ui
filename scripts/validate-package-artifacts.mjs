import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packageNames = ['tokens', 'core', 'components', 'charts'];
const compilerCall = /stylex\.(create|defineVars|defineConsts|keyframes|createTheme)\s*\(/;
const clientDirective = /^\s*(['"])use client\1;?/;

function filesUnder(directory, predicate = () => true) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...filesUnder(file, predicate));
    else if (predicate(file)) files.push(file);
  }
  return files;
}

function hasClientModule(directory) {
  return filesUnder(
    directory,
    (file) => /\.(ts|tsx)$/.test(file) && !/\.(test|bench)\.(ts|tsx)$/.test(file),
  ).some((file) => clientDirective.test(readFileSync(file, 'utf8')));
}

for (const packageName of packageNames) {
  const packageRoot = path.join(repoRoot, 'packages', packageName);
  const manifest = JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));

  assert.deepEqual(manifest.files, ['dist'], `${manifest.name} must publish only dist artifacts`);
  assert(manifest.description, `${manifest.name} must have an npm description`);
  assert.equal(
    manifest.repository?.url,
    'git+https://github.com/rauschermate/matix-ui.git',
    `${manifest.name} must identify its public source repository`,
  );
  assert.equal(
    manifest.repository?.directory,
    `packages/${packageName}`,
    `${manifest.name} must identify its package source directory`,
  );
  assert.equal(manifest.publishConfig?.access, 'public', `${manifest.name} must publish publicly`);
  assert.equal(
    manifest.publishConfig?.provenance,
    true,
    `${manifest.name} must enable npm provenance`,
  );

  for (const [dependency, version] of Object.entries(manifest.dependencies ?? {})) {
    assert(
      !version.startsWith('workspace:'),
      `${manifest.name} cannot publish ${dependency}@${version}`,
    );
  }

  for (const [subpath, target] of Object.entries(manifest.exports)) {
    const conditions = typeof target === 'string' ? { default: target } : target;
    assert(
      !Object.hasOwn(conditions, 'development'),
      `${manifest.name} ${subpath} exposes source through the standard development condition`,
    );
    for (const [condition, relativeFile] of Object.entries(conditions)) {
      assert(
        relativeFile.startsWith('./'),
        `${manifest.name} ${subpath} has an invalid ${condition}`,
      );
      assert(
        relativeFile.startsWith('./dist/'),
        `${manifest.name} ${subpath} ${condition} exposes a non-dist artifact`,
      );
      const file = path.resolve(packageRoot, relativeFile);
      assert(
        file.startsWith(`${packageRoot}${path.sep}`),
        `${manifest.name} ${subpath} escapes package`,
      );
      assert(
        existsSync(file),
        `${manifest.name} ${subpath} ${condition} is missing: ${relativeFile}`,
      );

      if (condition === 'types') {
        assert(
          relativeFile.endsWith('.d.ts'),
          `${manifest.name} ${subpath} types are not declarations`,
        );
      }
    }

    if (conditions.import) {
      assert.equal(
        conditions.default,
        conditions.import,
        `${manifest.name} ${subpath} import/default targets differ`,
      );
      assert(conditions.types, `${manifest.name} ${subpath} has JavaScript without declarations`);
    }

    if ((packageName === 'components' || packageName === 'charts') && conditions.import) {
      const sourceDirectory =
        subpath === '.'
          ? path.join(packageRoot, 'src')
          : path.join(packageRoot, 'src', subpath.slice(2));
      const output = readFileSync(path.resolve(packageRoot, conditions.import), 'utf8');
      assert.equal(
        clientDirective.test(output),
        hasClientModule(sourceDirectory),
        `${manifest.name} ${subpath} has an incorrect React client boundary`,
      );
    }
  }

  const distFiles = filesUnder(path.join(packageRoot, 'dist'));
  const declarations = distFiles.filter((file) => file.endsWith('.d.ts'));
  assert(declarations.length > 0, `${manifest.name} emitted no declarations`);

  for (const file of distFiles.filter((candidate) => candidate.endsWith('.js'))) {
    assert(!compilerCall.test(readFileSync(file, 'utf8')), `${file} contains uncompiled StyleX`);
  }

  const css = readFileSync(path.join(packageRoot, 'dist/globals.css'), 'utf8');
  assert(css.includes(':root'), `${manifest.name} CSS is missing token variables`);
  assert(css.length > 1_000, `${manifest.name} CSS is unexpectedly small`);
}

console.log(`Validated compiled artifacts and exports for ${packageNames.length} packages.`);
