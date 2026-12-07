#!/usr/bin/env node
// Detect the framework, bundler, package manager, test runner, and UI/styling systems of an app.
//
//   node detect.mjs --root . [--json]

import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import {
  STYLESHEET_EXTENSIONS,
  SYSTEMS,
  collectDependencies,
  formatTable,
  packageOf,
  parseArgs,
  parseImports,
  parseStylesheetImports,
  readJson,
  readSource,
  systemFor,
  toPosix,
  walkSourceFiles,
} from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const root = resolve(args.root ?? process.cwd());

const deps = collectDependencies(root);
const has = (name) => deps.has(name);

function detectFramework() {
  if (has('next'))
    return {
      framework: 'Next.js',
      bundler: has('@stylexjs/nextjs-plugin') ? 'webpack' : 'webpack or turbopack',
      version: deps.get('next').version,
    };
  if (has('@remix-run/react'))
    return { framework: 'Remix', bundler: 'vite', version: deps.get('@remix-run/react').version };
  if (has('@react-router/dev'))
    return {
      framework: 'React Router (framework mode)',
      bundler: 'vite',
      version: deps.get('@react-router/dev').version,
    };
  if (has('astro'))
    return { framework: 'Astro', bundler: 'vite', version: deps.get('astro').version };
  if (has('gatsby'))
    return { framework: 'Gatsby', bundler: 'webpack', version: deps.get('gatsby').version };
  if (has('react-scripts'))
    return {
      framework: 'Create React App',
      bundler: 'webpack (react-scripts)',
      version: deps.get('react-scripts').version,
    };
  if (has('expo') || has('react-native'))
    return {
      framework: 'React Native / Expo',
      bundler: 'metro',
      version: (deps.get('expo') ?? deps.get('react-native')).version,
    };
  if (has('vite'))
    return { framework: 'Vite SPA', bundler: 'vite', version: deps.get('vite').version };
  if (has('@rspack/core'))
    return { framework: 'custom', bundler: 'rspack', version: deps.get('@rspack/core').version };
  if (has('webpack'))
    return { framework: 'custom', bundler: 'webpack', version: deps.get('webpack').version };
  if (has('parcel'))
    return { framework: 'custom', bundler: 'parcel', version: deps.get('parcel').version };
  return { framework: 'unknown', bundler: 'unknown', version: null };
}

// Lockfiles live at the workspace root, which may be above `--root` in a monorepo.
function detectPackageManager() {
  let dir = root;
  for (let i = 0; i < 4; i += 1) {
    if (existsSync(join(dir, 'bun.lock')) || existsSync(join(dir, 'bun.lockb'))) return 'bun';
    if (existsSync(join(dir, 'pnpm-lock.yaml'))) return 'pnpm';
    if (existsSync(join(dir, 'yarn.lock'))) return 'yarn';
    if (existsSync(join(dir, 'package-lock.json'))) return 'npm';
    const pkg = readJson(join(dir, 'package.json'));
    if (pkg?.packageManager) return pkg.packageManager.split('@')[0];
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return 'unknown';
}

function detectTestRunner() {
  const runners = [];
  if (has('vitest')) runners.push('vitest');
  if (has('jest')) runners.push('jest');
  if (has('@playwright/test')) runners.push('playwright');
  if (has('cypress')) runners.push('cypress');
  return runners;
}

const PATTERNS = {
  styledCalls: {
    re: /\bstyled(?:\.[a-zA-Z]+|\()/g,
    label: 'styled() / styled.tag (Emotion, styled-components, Stitches)',
  },
  cssTemplate: { re: /\bcss`/g, label: 'css`` templates' },
  cssProp: { re: /\bcss=\{/g, label: 'css={} prop (Emotion)' },
  runtimeSx: {
    re: /\bsx=\{\{/g,
    label: 'sx={{ }} runtime objects (MUI, Chakra, Theme UI, Primer)',
  },
  tailwindClasses: {
    re: /className=["'`][^"'`]*\b(?:flex|grid|px-\d|py-\d|p-\d|m[trblxy]?-\d|text-(?:xs|sm|base|lg|xl)|bg-[a-z]+-\d{2,3}|rounded(?:-[a-z]+)?)\b/g,
    label: 'Tailwind utility class strings',
  },
  cnCalls: { re: /\b(?:cn|clsx|classnames|twMerge)\(/g, label: 'cn() / clsx() / twMerge() calls' },
  cvaCalls: { re: /\bcva\(/g, label: 'cva() variant definitions' },
  stylexCreate: { re: /\bstylex\.create\(/g, label: 'stylex.create() (StyleX already in use)' },
  styleObjects: { re: /\bstyle=\{\{/g, label: 'style={{ }} inline objects' },
  cssModules: {
    re: /from\s+['"][^'"]+\.module\.(?:css|scss|sass|less)['"]/g,
    label: 'CSS Modules imports',
  },
  globalCss: {
    re: /import\s+['"][^'"]+\.(?:css|scss|sass|less)['"]/g,
    label: 'stylesheet imports',
  },
  darkClass: {
    re: /['"`](?:dark:|\.dark\b|data-theme=|data-mantine-color-scheme|data-bs-theme|chakra-ui-dark|data-color-mode)/g,
    label: 'manual dark-mode signals',
  },
};

const files = walkSourceFiles(root);
const importCounts = new Map(); // package → count
const importFiles = new Map(); // package → Set(files)
const patternCounts = Object.fromEntries(
  Object.keys(PATTERNS).map((k) => [k, { count: 0, files: new Set() }]),
);
let shadcnUiFiles = 0;
let aiElementsFiles = 0;
let scanned = 0;

for (const file of files) {
  const source = readSource(file);
  if (source == null) continue;
  scanned += 1;
  const rel = toPosix(relative(root, file));
  if (/(?:^|\/)components\/ui\/[a-z0-9-]+\.tsx?$/.test(rel)) shadcnUiFiles += 1;
  if (/(?:^|\/)components\/ai-elements\/[a-z0-9-]+\.tsx?$/.test(rel)) aiElementsFiles += 1;
  for (const { specifier } of parseImports(source)) {
    const pkg = packageOf(specifier);
    if (!pkg) continue;
    importCounts.set(pkg, (importCounts.get(pkg) ?? 0) + 1);
    if (!importFiles.has(pkg)) importFiles.set(pkg, new Set());
    importFiles.get(pkg).add(rel);
  }
  for (const [key, { re }] of Object.entries(PATTERNS)) {
    const matches = source.match(re);
    if (matches) {
      patternCounts[key].count += matches.length;
      patternCounts[key].files.add(rel);
    }
  }
}

// Tailwind v4 and many CSS-first libraries are imported from CSS, not from JS.
let stylesheets = 0;
for (const file of walkSourceFiles(root, { extensions: STYLESHEET_EXTENSIONS })) {
  const source = readSource(file);
  if (source == null) continue;
  stylesheets += 1;
  const rel = toPosix(relative(root, file));
  for (const pkg of parseStylesheetImports(source)) {
    importCounts.set(pkg, (importCounts.get(pkg) ?? 0) + 1);
    if (!importFiles.has(pkg)) importFiles.set(pkg, new Set());
    importFiles.get(pkg).add(rel);
  }
}

const systems = [];
for (const system of SYSTEMS) {
  const packages = [];
  for (const [name, info] of deps) {
    if (systemFor(name)?.id === system.id)
      packages.push({
        name,
        version: info.version,
        imports: importCounts.get(name) ?? 0,
        files: importFiles.get(name)?.size ?? 0,
      });
  }
  for (const [name] of importCounts) {
    if (!deps.has(name) && systemFor(name)?.id === system.id)
      packages.push({
        name,
        version: null,
        imports: importCounts.get(name),
        files: importFiles.get(name)?.size ?? 0,
      });
  }
  if (packages.length === 0) continue;
  systems.push({
    id: system.id,
    name: system.name,
    kind: system.kind,
    guide: `references/${system.guide}`,
    packages: packages.sort((a, b) => b.imports - a.imports),
    imports: packages.reduce((n, p) => n + p.imports, 0),
    files: new Set(packages.flatMap((p) => [...(importFiles.get(p.name) ?? [])])).size,
  });
}

const shadcnLikely =
  shadcnUiFiles + aiElementsFiles > 0 &&
  (has('class-variance-authority') ||
    has('tailwind-merge') ||
    existsSync(join(root, 'components.json')));
if (shadcnLikely && !systems.some((s) => s.id === 'shadcn')) {
  systems.unshift({
    id: 'shadcn',
    name: 'shadcn/ui',
    kind: 'components',
    guide: 'references/from-shadcn.md',
    packages: [],
    imports: 0,
    files: shadcnUiFiles + aiElementsFiles,
  });
}

const { framework, bundler, version } = detectFramework();
const report = {
  root,
  framework,
  frameworkVersion: version,
  bundler,
  packageManager: detectPackageManager(),
  typescript: existsSync(join(root, 'tsconfig.json')),
  testRunners: detectTestRunner(),
  storybook: [...deps.keys()].some((d) => d.startsWith('@storybook/') || d === 'storybook'),
  react: deps.get('react')?.version ?? null,
  filesScanned: scanned,
  stylesheetsScanned: stylesheets,
  shadcnUiFiles,
  aiElementsFiles,
  systems,
  patterns: Object.fromEntries(
    Object.entries(patternCounts).map(([k, v]) => [
      k,
      { label: PATTERNS[k].label, count: v.count, files: v.files.size },
    ]),
  ),
  guides: [
    ...new Set(
      systems.filter((s) => s.kind !== 'icons' && s.kind !== 'target').map((s) => s.guide),
    ),
  ],
};

if (args.json) {
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} else {
  const lines = [];
  lines.push(`# matix-migrate detect — ${root}`);
  lines.push('');
  lines.push(
    `Framework: ${framework}${version ? ` ${version}` : ''} (${bundler}) · package manager: ${report.packageManager} · React ${report.react ?? '?'} · TypeScript: ${report.typescript ? 'yes' : 'no'}`,
  );
  lines.push(
    `Tests: ${report.testRunners.join(', ') || 'none found'} · Storybook: ${report.storybook ? 'yes' : 'no'} · files scanned: ${scanned} (+ ${stylesheets} stylesheet(s))`,
  );
  lines.push('');
  if (systems.length === 0) {
    lines.push(
      'No known UI or styling system found. Read references/from-other-systems.md § If the system is not listed.',
    );
  } else {
    lines.push('## Systems in use');
    lines.push('');
    lines.push(
      formatTable(
        systems.map((s) => [
          s.name,
          s.kind,
          s.packages.map((p) => `${p.name}${p.version ? `@${p.version}` : ''}`).join(', ') ||
            '(copied source)',
          s.imports,
          s.files,
          s.guide,
        ]),
        ['System', 'Kind', 'Packages', 'Imports', 'Files', 'Guide'],
      ),
    );
  }
  lines.push('');
  lines.push('## Styling patterns');
  lines.push('');
  lines.push(
    formatTable(
      Object.values(report.patterns)
        .filter((p) => p.count > 0)
        .map((p) => [p.label, p.count, p.files]),
      ['Pattern', 'Occurrences', 'Files'],
    ),
  );
  if (shadcnUiFiles > 0) {
    lines.push('');
    lines.push(`${shadcnUiFiles} file(s) under components/ui — shadcn-style copied components.`);
  }
  if (aiElementsFiles > 0) {
    lines.push('');
    lines.push(
      `${aiElementsFiles} file(s) under components/ai-elements — AI Elements copied components (references/from-shadcn.md § AI Elements).`,
    );
  }
  lines.push('');
  lines.push('## Read next');
  lines.push('');
  lines.push('- references/00-matix-api.md');
  for (const g of report.guides) lines.push(`- ${g}`);
  if (report.guides.length === 0) lines.push('- references/from-other-systems.md');
  process.stdout.write(`${lines.join('\n')}\n`);
}
