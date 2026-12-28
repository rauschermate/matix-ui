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

function cssVariableDefinitions(css) {
  return new Set([...css.matchAll(/(--x[0-9a-z]+)\s*:/g)].map((match) => match[1]));
}

function cssVariableReferences(css) {
  return new Set([...css.matchAll(/var\((--x[0-9a-z]+)/g)].map((match) => match[1]));
}

function cssClassNames(css) {
  return new Set([...css.matchAll(/\.([mx][0-9a-z]+)(?![0-9a-z-])/g)].map((match) => match[1]));
}

const sheetImport = /^@import "@matixui\/([a-z]+)\/globals\.css";\n/;

// Each sheet holds its own rules and imports the sheet below it; a consumer
// bundler follows the imports, so the checks must too.
function resolvedSheet(packageName) {
  const css = readFileSync(
    path.join(repoRoot, 'packages', packageName, 'dist/globals.css'),
    'utf8',
  );
  const dependency = css.match(sheetImport)?.[1];
  return dependency ? `${resolvedSheet(dependency)}\n${css.replace(sheetImport, '')}` : css;
}

function specificitySteps(rule) {
  return rule.split(':not(#\\#)').length - 1;
}

// The same property must rank the same in every package sheet, or a rule in
// one sheet beats its override in another.
function plainWidthSteps(css) {
  return new Set(
    css
      .split('\n')
      .filter((rule) => /^\.[mx][0-9a-z]+(:not\(#\\#\))*\{width:/.test(rule))
      .map(specificitySteps),
  );
}

// Compiled StyleX style objects are flat literals ending in `$$css:!0`; every
// string value inside one is a space-separated list of class names the
// stylesheet must define.
function compiledClassNames(js) {
  const names = new Set();
  for (const object of js.matchAll(/\{([^{}]*)\$\$css:\s*(?:!0|true)[^{}]*\}/g)) {
    for (const value of object[1].matchAll(/:[`"']([^`"']*)[`"']/g)) {
      for (const name of value[1].split(/\s+/)) {
        if (/^[mx][0-9a-z]+$/.test(name)) names.add(name);
      }
    }
  }
  return names;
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

  // A consumer's StyleX compiler hashes `@matixui/tokens/<name>.stylex` from the
  // dist path it resolves to. Every variable file must therefore publish at
  // `dist/<name>.js` under the subpath `./<name>` — nothing else matches the
  // names compiled into the library.
  if (packageName === 'tokens') {
    const sourceRoot = path.join(packageRoot, 'src');
    for (const file of filesUnder(sourceRoot, (candidate) => candidate.endsWith('.stylex.ts'))) {
      const name = path.relative(sourceRoot, file).slice(0, -'.ts'.length);
      assert.equal(
        manifest.exports[`./${name}`]?.import,
        `./dist/${name}.js`,
        `${manifest.name} must export ./${name} from ./dist/${name}.js`,
      );
    }
  }

  const distFiles = filesUnder(path.join(packageRoot, 'dist'));
  const declarations = distFiles.filter((file) => file.endsWith('.d.ts'));
  assert(declarations.length > 0, `${manifest.name} emitted no declarations`);

  const ownCss = readFileSync(path.join(packageRoot, 'dist/globals.css'), 'utf8');
  const css = resolvedSheet(packageName);
  assert(css.includes(':root'), `${manifest.name} CSS is missing token variables`);
  assert(ownCss.length > 1_000, `${manifest.name} CSS is unexpectedly small`);
  if (packageName !== 'tokens') {
    // `createTheme` emits `.x.x:root` selectors. Only a bare `:root` rule repeats the tokens.
    assert(!/(^|[\s,}]):root\b/.test(ownCss), `${manifest.name} CSS repeats the token variables`);
    assert(
      !/^\.x[0-9a-z]+:not\(#/m.test(ownCss),
      `${manifest.name} CSS ships atomic classes with the app's \`x\` prefix`,
    );
  }

  // The package build does not resolve `[hooks.x]` as a property name, so the
  // rule sets a hashed name that nothing reads. Use the literal `--mtx-*` name.
  const readVariables = cssVariableReferences(css);
  const deadVariables = [...ownCss.matchAll(/^.*\{(--x[0-9a-z]+):[^}]*\}/gm)]
    .filter(([, variable]) => !readVariables.has(variable))
    .map(([rule]) => rule);
  assert.deepEqual(
    packageName === 'tokens' ? [] : deadVariables,
    [],
    `${manifest.name} CSS sets StyleX variables that no rule reads`,
  );

  const definedVariables = cssVariableDefinitions(css);
  const undefinedVariables = [...cssVariableReferences(css)].filter(
    (variable) => !definedVariables.has(variable),
  );
  assert.deepEqual(
    undefinedVariables,
    [],
    `${manifest.name} CSS references StyleX variables it never defines`,
  );

  // The appearance stylesheet is generated from a separate compile. If its
  // names drift from globals.css, the toggle sets variables nothing reads.
  if (packageName === 'tokens') {
    const appearance = readFileSync(path.join(packageRoot, 'dist/appearance.css'), 'utf8');
    const strayVariables = [...cssVariableDefinitions(appearance)].filter(
      (variable) => !definedVariables.has(variable),
    );
    assert.deepEqual(
      strayVariables,
      [],
      `${manifest.name} appearance.css sets StyleX variables that globals.css never defines`,
    );
    const definedClasses = cssClassNames(css);
    const strayClasses = [...cssClassNames(appearance)].filter((name) => !definedClasses.has(name));
    assert.deepEqual(
      strayClasses,
      [],
      `${manifest.name} appearance.css targets theme classes that globals.css never defines`,
    );
  }

  const classNames = cssClassNames(css);
  for (const file of distFiles.filter((candidate) => candidate.endsWith('.js'))) {
    const js = readFileSync(file, 'utf8');
    assert(!compilerCall.test(js), `${file} contains uncompiled StyleX`);
    const compiled = [...compiledClassNames(js)];
    // The build keeps theme names, because app code computes them itself.
    const themeNames = new Set(
      [...js.matchAll(/\{(x[0-9a-z]+):`(x[0-9a-z]+) \1`/g)].flatMap(([, group, theme]) => [
        group,
        theme,
      ]),
    );
    if (packageName !== 'tokens') {
      assert.deepEqual(
        compiled.filter((name) => name.startsWith('x') && !themeNames.has(name)),
        [],
        `${path.relative(repoRoot, file)} uses atomic classes with the app's \`x\` prefix`,
      );
    }
    const missingClasses = compiled.filter((name) => !classNames.has(name));
    assert.deepEqual(
      missingClasses,
      [],
      `${path.relative(repoRoot, file)} uses class names missing from globals.css`,
    );
  }
}

const widthSteps = new Set(
  ['core', 'components', 'charts'].flatMap((packageName) => [
    ...plainWidthSteps(
      readFileSync(path.join(repoRoot, 'packages', packageName, 'dist/globals.css'), 'utf8'),
    ),
  ]),
);
assert.equal(widthSteps.size, 1, `Package sheets rank \`width\` differently: ${[...widthSteps]}`);

console.log(`Validated compiled artifacts and exports for ${packageNames.length} packages.`);
