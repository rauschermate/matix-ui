import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reactMajor = process.argv[process.argv.indexOf('--react') + 1] || '19';
const framework = process.argv[process.argv.indexOf('--framework') + 1] || 'all';
const packageNames = ['tokens', 'core', 'components', 'charts'];

assert(['18', '19'].includes(reactMajor), '--react must be 18 or 19');
assert(['vite', 'all'].includes(framework), '--framework must be vite or all');
assert(reactMajor === '19' || framework === 'vite', 'Next smoke test is assigned to React 19');

const reactVersions = {
  18: {
    react: '18.3.1',
    typesReact: '^18.3.0',
    typesReactDom: '^18.3.0',
  },
  19: {
    react: '19.2.5',
    typesReact: '^19.2.0',
    typesReactDom: '^19.2.0',
  },
}[reactMajor];

async function run(command, args, cwd) {
  const child = await exec(command, args, {
    cwd,
    maxBuffer: 10 * 1024 * 1024,
    env: { ...process.env, CI: '1', NEXT_TELEMETRY_DISABLED: '1' },
  }).catch((error) => {
    process.stdout.write(error.stdout ?? '');
    process.stderr.write(error.stderr ?? '');
    throw error;
  });
  process.stdout.write(child.stdout);
  process.stderr.write(child.stderr);
}

async function writeJson(file, value) {
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
}

async function cssFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await cssFiles(file)));
    else if (entry.name.endsWith('.css')) files.push(file);
  }
  return files;
}

async function assertBundledCss(directory, label) {
  const files = await cssFiles(directory);
  assert(files.length > 0, `${label} emitted no CSS`);
  const css = (await Promise.all(files.map((file) => readFile(file, 'utf8')))).join('\n');
  assert(css.includes(':root'), `${label} dropped the Matix token CSS`);
  assert(css.length > 10_000, `${label} CSS is unexpectedly small`);

  // The components and charts sheets both import the token sheet. The bundler
  // must load it once, not once per importer.
  const tokensCss = await readFile(
    path.join(consumer, 'node_modules/@matixui/tokens/dist/globals.css'),
    'utf8',
  );
  const variable = tokensCss.match(/(--x[0-9a-z]+):/)[1];
  const occurrences = (text) => text.split(`${variable}:`).length - 1;
  assert(
    occurrences(css) < 2 * occurrences(tokensCss),
    `${label} bundled the Matix token CSS more than once`,
  );
}

const setupDoc = path.join(repoRoot, 'skills/matix-migrate/references/01-setup-stylex.md');
const appCanvas = '#fdf4e7';

async function documentedConfig(file) {
  const doc = await readFile(setupDoc, 'utf8');
  const name = file.replaceAll('.', '\\.');
  const block = doc.match(new RegExp(`^\`${name}\`[\\s\\S]*?\`\`\`js\\n([\\s\\S]*?)\`\`\``, 'm'));
  assert(block, `01-setup-stylex.md has no ${file} block`);
  return block[1];
}

// The Next.js setup from 01-setup-stylex.md, with a theme file of the app's own that
// the layout imports through `@/`. Under Turbopack that import fails if the config
// takes its root from __dirname. The app has its own package.json because
// babel.config.js is CommonJS and the consumer is `"type": "module"`.
async function writeNextStylexApp(appRoot) {
  await mkdir(path.join(appRoot, 'src/app'), { recursive: true });
  await mkdir(path.join(appRoot, 'src/theme'), { recursive: true });
  await writeJson(path.join(appRoot, 'package.json'), { name: 'next-stylex', private: true });
  await writeJson(path.join(appRoot, 'tsconfig.json'), {
    compilerOptions: {
      target: 'ES2022',
      lib: ['dom', 'dom.iterable', 'esnext'],
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: 'esnext',
      moduleResolution: 'bundler',
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: 'react-jsx',
      plugins: [{ name: 'next' }],
      paths: { '@/*': ['./src/*'] },
    },
    include: ['next-env.d.ts', 'src/**/*.ts', 'src/**/*.tsx'],
  });
  await writeFile(path.join(appRoot, 'next.config.mjs'), `export default { output: 'export' };\n`);
  await writeFile(path.join(appRoot, 'babel.config.js'), await documentedConfig('babel.config.js'));
  await writeFile(
    path.join(appRoot, 'postcss.config.mjs'),
    await documentedConfig('postcss.config.mjs'),
  );
  await writeFile(path.join(appRoot, 'src/app/globals.css'), '@stylex;\n');
  await writeFile(
    path.join(appRoot, 'src/theme/brand.stylex.ts'),
    `import * as stylex from '@stylexjs/stylex';\n\nexport const brand = stylex.defineVars({ canvas: '${appCanvas}' });\n`,
  );
  await writeFile(
    path.join(appRoot, 'src/app/layout.tsx'),
    `import * as stylex from '@stylexjs/stylex';\nimport type { ReactNode } from 'react';\nimport { brand } from '@/theme/brand.stylex';\nimport '@matixui/components/globals.css';\nimport './globals.css';\n\nconst styles = stylex.create({ body: { backgroundColor: brand.canvas } });\n\nexport default function Layout({ children }: { children: ReactNode }) {\n  return <html><body {...stylex.props(styles.body)}>{children}</body></html>;\n}\n`,
  );
  await writeFile(
    path.join(appRoot, 'src/app/page.tsx'),
    `import { Button } from '@matixui/components/button';\n\nexport default function Page() {\n  return <Button>Continue</Button>;\n}\n`,
  );
}

async function assertAppTheme(directory) {
  const files = await cssFiles(directory);
  const css = (await Promise.all(files.map((file) => readFile(file, 'utf8')))).join('\n');
  const variable = css.match(new RegExp(`(--x[0-9a-z]+):${appCanvas}`))?.[1];
  assert(variable, 'Next.js with StyleX did not emit the app theme from brand.stylex.ts');
  assert(
    css.includes(`background-color:var(${variable})`),
    'Next.js with StyleX: no app style uses the app theme variable',
  );
}

const tempRoot = await mkdtemp(path.join(os.tmpdir(), `matix-packages-react-${reactMajor}-`));
const tarballDirectory = path.join(tempRoot, 'tarballs');
const consumer = path.join(tempRoot, 'consumer');

try {
  await mkdir(tarballDirectory);
  await mkdir(consumer);

  const tarballs = {};
  for (const packageName of packageNames) {
    const packageRoot = path.join(repoRoot, 'packages', packageName);
    const { stdout } = await exec('npm', ['pack', '--json', '--ignore-scripts', packageRoot], {
      cwd: tarballDirectory,
      maxBuffer: 10 * 1024 * 1024,
    });
    const result = JSON.parse(stdout);
    tarballs[packageName] = path.join(tarballDirectory, result[0].filename);
  }

  // Only the packages our peer ranges constrain track the repo. The rest of
  // this consumer's toolchain stays deliberately behind ours — a consumer on an
  // older TypeScript, Vite and Next must still install and build against the
  // packed artifacts, and `skipLibCheck: false` below makes its tsc read our
  // shipped .d.ts in full.
  const dependencies = {
    '@babel/core': '7.29.7',
    '@base-ui/react': '1.9.0',
    '@matixui/charts': `file:${tarballs.charts}`,
    '@matixui/components': `file:${tarballs.components}`,
    '@matixui/core': `file:${tarballs.core}`,
    '@matixui/tokens': `file:${tarballs.tokens}`,
    // Must match the StyleX that compiled the packed globals.css, or the
    // consumer's class names will not match the shipped stylesheet.
    '@stylexjs/babel-plugin': '0.19.2',
    '@stylexjs/stylex': '0.19.2',
    '@tanstack/react-table': '9.3.1',
    '@types/node': '^25.0.0',
    '@types/react': reactVersions.typesReact,
    '@types/react-dom': reactVersions.typesReactDom,
    react: reactVersions.react,
    'react-dom': reactVersions.react,
    typescript: '5.9.3',
    vite: '7.3.2',
  };
  if (framework === 'all') {
    Object.assign(dependencies, {
      next: '16.2.4',
      '@stylexjs/postcss-plugin': '0.19.2',
      autoprefixer: '10.7.1',
      postcss: '8.5.32',
    });
  }

  await writeJson(path.join(consumer, 'package.json'), {
    name: 'matix-packed-consumer',
    private: true,
    type: 'module',
    scripts: {
      'build:vite':
        'tsc -p vite/tsconfig.json --noEmit && vite build --config vite/vite.config.mjs',
      ...(framework === 'all' ? { 'build:next': 'next build' } : {}),
    },
    dependencies,
  });

  const viteRoot = path.join(consumer, 'vite');
  await mkdir(path.join(viteRoot, 'src'), { recursive: true });
  await writeFile(
    path.join(viteRoot, 'index.html'),
    '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n',
  );
  await writeJson(path.join(viteRoot, 'tsconfig.json'), {
    compilerOptions: {
      target: 'ES2022',
      useDefineForClassFields: true,
      lib: ['ES2022', 'DOM', 'DOM.Iterable'],
      allowJs: false,
      skipLibCheck: false,
      esModuleInterop: true,
      allowSyntheticDefaultImports: true,
      strict: true,
      forceConsistentCasingInFileNames: true,
      module: 'ESNext',
      moduleResolution: 'Bundler',
      resolveJsonModule: true,
      isolatedModules: true,
      noEmit: true,
      jsx: 'react-jsx',
    },
    include: ['src'],
  });
  await writeFile(
    path.join(viteRoot, 'vite.config.mjs'),
    `import { defineConfig } from 'vite';\nimport { fileURLToPath } from 'node:url';\n\nexport default defineConfig({\n  root: fileURLToPath(new URL('.', import.meta.url)),\n  build: { outDir: '../vite-dist', emptyOutDir: true },\n});\n`,
  );
  await writeFile(
    path.join(viteRoot, 'src/main.tsx'),
    `import '@matixui/components/globals.css';\nimport '@matixui/charts/globals.css';\nimport * as stylex from '@stylexjs/stylex';\nimport { Button } from '@matixui/components/button';\nimport { Card } from '@matixui/components/card';\nimport { LineChart } from '@matixui/charts/line-chart';\nimport { densityCompact } from '@matixui/tokens/themes/density-compact';\nimport { createRoot } from 'react-dom/client';\n\nconst series = [{ id: 'revenue', data: [{ x: 0, y: 12 }, { x: 1, y: 19 }] }];\n\nfunction App() {\n  return (\n    <main {...stylex.props(...densityCompact)}>\n      <Card><Card.Body><Button>Continue</Button></Card.Body></Card>\n      <LineChart width={640} series={series} />\n    </main>\n  );\n}\n\ncreateRoot(document.getElementById('root')!).render(<App />);\n`,
  );

  if (framework === 'all') {
    const appRoot = path.join(consumer, 'app');
    await mkdir(appRoot);
    await writeFile(
      path.join(appRoot, 'layout.tsx'),
      `import '@matixui/components/globals.css';\nimport '@matixui/charts/globals.css';\nimport type { ReactNode } from 'react';\n\nexport default function Layout({ children }: { children: ReactNode }) {\n  return <html><body>{children}</body></html>;\n}\n`,
    );
    await writeFile(
      path.join(appRoot, 'page.tsx'),
      `import { Button } from '@matixui/components/button';\nimport { Card } from '@matixui/components/card';\nimport { LineChart } from '@matixui/charts/line-chart';\nimport { Sparkline } from '@matixui/charts/sparkline';\n\nconst series = [{ id: 'revenue', data: [{ x: 0, y: 12 }, { x: 1, y: 19 }] }];\n\nexport default function Page() {\n  return (\n    <main>\n      <Card><Card.Body><Button>Continue</Button></Card.Body></Card>\n      <LineChart width={640} series={series} />\n      <Sparkline data={[{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 2 }]} />\n    </main>\n  );\n}\n`,
    );
    await writeFile(
      path.join(consumer, 'next.config.mjs'),
      `export default { output: 'export' };\n`,
    );
  }

  // A consumer that compiles its own StyleX resolves `@matixui/tokens/*.stylex`
  // through the packed tarball. Its variable names must match the ones the
  // library was compiled with, or `createTheme` and token references target
  // variables that nothing defines.
  await writeFile(
    path.join(consumer, 'stylex-consumer.mjs'),
    `import * as stylex from '@stylexjs/stylex';\nimport { colors } from '@matixui/tokens/colors.stylex';\nimport { seeds } from '@matixui/tokens/seeds.stylex';\nimport { spacing } from '@matixui/tokens/spacing.stylex';\n\nexport const brand = stylex.createTheme(seeds, { primary: '#2563eb' });\nexport const styles = stylex.create({ card: { color: colors.primary, padding: spacing['4'] } });\n`,
  );
  await writeFile(
    path.join(consumer, 'stylex-check.mjs'),
    `import assert from 'node:assert/strict';\nimport { readFileSync } from 'node:fs';\nimport { createRequire } from 'node:module';\nimport { transformAsync } from '@babel/core';\nimport stylexPlugin from '@stylexjs/babel-plugin';\n\nconst require = createRequire(import.meta.url);\nconst filename = new URL('./stylex-consumer.mjs', import.meta.url).pathname;\nconst result = await transformAsync(readFileSync(filename, 'utf8'), {\n  filename,\n  babelrc: false,\n  configFile: false,\n  plugins: [[stylexPlugin, { dev: false, runtimeInjection: false, unstable_moduleResolution: { type: 'commonJS', rootDir: process.cwd() } }]],\n});\nconst css = readFileSync(require.resolve('@matixui/tokens/globals.css'), 'utf8');\nconst defined = new Set([...css.matchAll(/(--x[0-9a-z]+)\\s*:/g)].map((m) => m[1]));\nconst rules = result.metadata.stylex.map(([, rule]) => rule.ltr);\nassert(rules.length >= 3, 'consumer compile produced no StyleX rules');\nfor (const rule of rules) {\n  for (const [, variable] of rule.matchAll(/var\\((--x[0-9a-z]+)/g)) {\n    assert(defined.has(variable), rule + ' references ' + variable + ', which @matixui/tokens/globals.css never defines');\n  }\n  for (const [, variable] of rule.matchAll(/\\{(--x[0-9a-z]+):/g)) {\n    assert(defined.has(variable), rule + ' themes ' + variable + ', which @matixui/tokens/globals.css never defines');\n  }\n}\nassert(rules.some((rule) => rule.includes('#2563eb')), 'createTheme did not compile');\nconsole.log('Consumer StyleX compile matched ' + rules.length + ' rules against the packed tokens.');\n`,
  );

  await run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], consumer);
  await run('node', ['stylex-check.mjs'], consumer);
  await run('npm', ['run', 'build:vite'], consumer);
  await assertBundledCss(path.join(consumer, 'vite-dist'), `Vite / React ${reactMajor}`);

  if (framework === 'all') {
    await run('npm', ['run', 'build:next'], consumer);
    await assertBundledCss(path.join(consumer, '.next/static'), 'Next.js');

    // Written after the first build: that build type-checks every .tsx file below it.
    const nextStylex = path.join(consumer, 'next-stylex');
    await writeNextStylexApp(nextStylex);
    await run(path.join(consumer, 'node_modules/.bin/next'), ['build'], nextStylex);
    await assertBundledCss(path.join(nextStylex, '.next/static'), 'Next.js with StyleX');
    await assertAppTheme(path.join(nextStylex, '.next/static'));
  }

  console.log(`Packed ${framework} consumer passed with React ${reactMajor}.`);
} finally {
  if (process.env.KEEP_PACKAGE_SMOKE_TMP === '1') console.log(`Kept ${tempRoot}`);
  else await rm(tempRoot, { recursive: true, force: true });
}
