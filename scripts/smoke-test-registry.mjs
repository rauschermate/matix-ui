/**
 * Copy every registry item into a fresh consumer with the built CLI, then
 * check that the copy typechecks and compiles under the StyleX setup the CLI
 * README documents.
 *
 *   bun run build --filter=matixui && bun run registry:smoke
 */

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import stylexPostcssPlugin from '@stylexjs/postcss-plugin';

const exec = promisify(execFile);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = path.join(repoRoot, 'packages/cli/dist/index.js');

async function run(command, args, cwd) {
  return exec(command, args, { cwd, maxBuffer: 10 * 1024 * 1024 }).catch((error) => {
    process.stdout.write(error.stdout ?? '');
    process.stderr.write(error.stderr ?? '');
    throw error;
  });
}

async function sourceFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await sourceFiles(file)));
    else files.push(file);
  }
  return files;
}

// Inside the repo's node_modules, so the consumer resolves React, Base UI and
// StyleX from the workspace without an install.
const cacheRoot = path.join(repoRoot, 'node_modules/.cache');
await mkdir(cacheRoot, { recursive: true });
const consumer = await mkdtemp(path.join(cacheRoot, 'matix-registry-smoke-'));

try {
  await mkdir(path.join(consumer, 'src'));
  await writeFile(
    path.join(consumer, 'package.json'),
    `${JSON.stringify({ name: 'matix-registry-consumer', private: true, type: 'module' }, null, 2)}\n`,
  );

  // bun installs the optional table peer next to the components package only.
  await mkdir(path.join(consumer, 'node_modules/@tanstack'), { recursive: true });
  await symlink(
    path.join(repoRoot, 'packages/components/node_modules/@tanstack/react-table'),
    path.join(consumer, 'node_modules/@tanstack/react-table'),
  );

  await run('node', [cli, 'init', '--no-install'], consumer);
  await run('node', [cli, 'add', '--all', '--no-install'], consumer);

  const files = await sourceFiles(path.join(consumer, 'src'));
  for (const file of files) {
    const content = await readFile(file, 'utf8');
    assert(
      !/\bfrom\s+['"]@matixui\//.test(content),
      `${path.relative(consumer, file)} still imports a @matixui package`,
    );
  }

  await writeFile(
    path.join(consumer, 'src/app.tsx'),
    `import * as stylex from '@stylexjs/stylex';
import { Button } from './components/ui/button';
import { Dialog } from './components/ui/dialog';
import { LineChart } from './components/charts/line-chart';
import { seeds } from './tokens/seeds.stylex';
import { colors } from './tokens/colors.stylex';
import './tokens/appearance.css';

const brand = stylex.createTheme(seeds, { primary: '#2563eb' });
const styles = stylex.create({ main: { color: colors.fgBase } });

export function App() {
  return (
    <main {...stylex.props(brand, styles.main)}>
      <Button>Continue</Button>
      <Dialog.Root><Dialog.Trigger>Open</Dialog.Trigger></Dialog.Root>
      <LineChart width={640} series={[{ id: 'a', data: [{ x: 0, y: 1 }, { x: 1, y: 2 }] }]} />
    </main>
  );
}
`,
  );
  await writeFile(path.join(consumer, 'src/css.d.ts'), `declare module '*.css';\n`);
  await writeFile(
    path.join(consumer, 'tsconfig.json'),
    `${JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'Bundler',
          types: ['node', 'react', 'react-dom'],
          jsx: 'react-jsx',
          strict: true,
          skipLibCheck: true,
          isolatedModules: true,
          noEmit: true,
        },
        include: ['src'],
      },
      null,
      2,
    )}\n`,
  );
  await run(path.join(repoRoot, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.json'], consumer);

  // The babel options from the CLI README.
  const result = await postcss([
    stylexPostcssPlugin({
      cwd: consumer,
      include: ['src/**/*.{ts,tsx}'],
      useCSSLayers: false,
      babelConfig: {
        babelrc: false,
        configFile: false,
        presets: [['@babel/preset-typescript', { allExtensions: true, isTSX: true }]],
        plugins: [
          [
            '@stylexjs/babel-plugin',
            {
              dev: false,
              runtimeInjection: false,
              enableInlinedConditionalMerge: true,
              treeshakeCompensation: true,
              unstable_moduleResolution: { type: 'commonJS', rootDir: consumer },
            },
          ],
        ],
      },
    }),
  ]).process('@stylex;\n', { from: path.join(consumer, 'src/globals.css'), map: false });
  const css = result.css;
  assert(css.length > 10_000, 'the consumer compiled unexpectedly little CSS');

  const defined = new Set([...css.matchAll(/(--x[0-9a-z]+)\s*:/g)].map((match) => match[1]));
  const referenced = new Set([...css.matchAll(/var\((--x[0-9a-z]+)/g)].map((match) => match[1]));
  const undefinedVars = [...referenced].filter((name) => !defined.has(name));
  assert.deepEqual(undefinedVars, [], 'the compiled CSS references undefined variables');

  const appearance = await readFile(path.join(consumer, 'src/tokens/appearance.css'), 'utf8');
  const appearanceVars = new Set(
    [...appearance.matchAll(/(--x[0-9a-z]+)\s*:/g)].map((match) => match[1]),
  );
  const strayVars = [...appearanceVars].filter((name) => !defined.has(name));
  assert(appearanceVars.size > 0, 'appearance.css sets no variables');
  assert.deepEqual(strayVars, [], 'appearance.css sets variables the build never defines');

  const themeClasses = new Set([...appearance.matchAll(/\.(x[0-9a-z]+)\.\1/g)].map((m) => m[1]));
  const strayThemes = [...themeClasses].filter((name) => !css.includes(`.${name}.${name}`));
  assert.deepEqual(strayThemes, [], 'appearance.css targets theme classes the build never emits');

  const { stdout } = await run('node', [cli, 'diff'], consumer);
  assert.match(stdout, /Your files match/);

  const button = path.join(consumer, 'src/components/ui/button/button.tsx');
  await writeFile(button, `${await readFile(button, 'utf8')}\n// local change\n`);
  const changed = await exec('node', [cli, 'diff', 'button'], { cwd: consumer }).then(
    () => null,
    (error) => error,
  );
  assert(changed?.stdout.includes('-// local change'), 'diff missed a local change');

  console.log(
    `Registry smoke test passed: ${files.length} files, ${defined.size} variables, ` +
      `${appearanceVars.size} appearance variables, ${themeClasses.size} theme classes.`,
  );
} finally {
  await rm(consumer, { recursive: true, force: true });
}
