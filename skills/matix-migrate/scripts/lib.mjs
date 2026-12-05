// Shared helpers for the matix-migrate scripts. Node 18+, no dependencies.

import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const SOURCE_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.mdx']);

export const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.turbo',
  '.vercel',
  '.cache',
  '.matix-migrate',
  'dist',
  'build',
  'out',
  'coverage',
  'storybook-static',
  '.storybook-static',
  'public',
  '.output',
  '.svelte-kit',
  '.nuxt',
]);

/**
 * Known UI systems. `packages` are exact names or prefixes (ending in `/`).
 * `guide` is the reference file to read. `kind` groups the report.
 */
export const SYSTEMS = [
  {
    id: 'shadcn',
    name: 'shadcn/ui',
    kind: 'components',
    packages: ['class-variance-authority', 'tailwind-merge', 'radix-ui', 'cmdk', 'vaul', 'sonner'],
    guide: 'from-shadcn.md',
  },
  {
    id: 'mui',
    name: 'Material UI',
    kind: 'components',
    packages: [
      '@mui/material',
      '@mui/system',
      '@mui/joy',
      '@mui/lab',
      '@mui/x-',
      '@mui/material-nextjs',
    ],
    guide: 'from-mui.md',
  },
  {
    id: 'antd',
    name: 'Ant Design',
    kind: 'components',
    packages: ['antd', '@ant-design/', 'antd-style'],
    guide: 'from-antd.md',
  },
  {
    id: 'chakra',
    name: 'Chakra UI',
    kind: 'components',
    packages: ['@chakra-ui/'],
    guide: 'from-chakra.md',
  },
  {
    id: 'mantine',
    name: 'Mantine',
    kind: 'components',
    packages: ['@mantine/', 'postcss-preset-mantine'],
    guide: 'from-mantine.md',
  },
  {
    id: 'radix-themes',
    name: 'Radix Themes',
    kind: 'components',
    packages: ['@radix-ui/themes'],
    guide: 'from-radix-themes.md',
  },
  {
    id: 'heroui',
    name: 'HeroUI / NextUI',
    kind: 'components',
    packages: ['@heroui/', '@nextui-org/'],
    guide: 'from-heroui.md',
  },
  {
    id: 'bootstrap',
    name: 'Bootstrap',
    kind: 'components',
    packages: ['bootstrap', 'react-bootstrap', 'reactstrap'],
    guide: 'from-bootstrap.md',
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    kind: 'styling',
    packages: [
      'tailwindcss',
      '@tailwindcss/',
      'daisyui',
      'flowbite-react',
      'preline',
      'tailwind-variants',
    ],
    guide: 'from-tailwind.md',
  },
  {
    id: 'headless',
    name: 'Headless primitives',
    kind: 'headless',
    packages: [
      '@headlessui/react',
      '@radix-ui/react-',
      'react-aria-components',
      '@ark-ui/react',
      '@ariakit/react',
      'react-aria',
      'react-stately',
    ],
    guide: 'from-tailwind.md',
  },
  {
    id: 'emotion',
    name: 'Emotion',
    kind: 'styling',
    packages: ['@emotion/'],
    guide: 'from-emotion-styled.md',
  },
  {
    id: 'styled-components',
    name: 'styled-components',
    kind: 'styling',
    packages: ['styled-components', 'babel-plugin-styled-components'],
    guide: 'from-emotion-styled.md',
  },
  {
    id: 'css-in-js-other',
    name: 'Other CSS-in-JS',
    kind: 'styling',
    packages: [
      '@stitches/',
      'styled-system',
      'rebass',
      'goober',
      '@linaria/',
      'styletron-react',
      'theme-ui',
      '@theme-ui/',
      '@vanilla-extract/',
      '@pandacss/',
      '@kuma-ui/',
      'tamagui',
      '@tamagui/',
    ],
    guide: 'from-emotion-styled.md',
  },
  {
    id: 'fluent',
    name: 'Fluent UI',
    kind: 'components',
    packages: ['@fluentui/react-components', '@fluentui/react'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'carbon',
    name: 'Carbon',
    kind: 'components',
    packages: ['@carbon/react', '@carbon/styles'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'polaris',
    name: 'Shopify Polaris',
    kind: 'components',
    packages: ['@shopify/polaris'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'primer',
    name: 'GitHub Primer',
    kind: 'components',
    packages: ['@primer/react', '@primer/primitives'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'blueprint',
    name: 'Blueprint',
    kind: 'components',
    packages: ['@blueprintjs/'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'semantic',
    name: 'Semantic UI',
    kind: 'components',
    packages: ['semantic-ui-react', 'semantic-ui-css', 'fomantic-ui-css'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'grommet',
    name: 'Grommet',
    kind: 'components',
    packages: ['grommet'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'park-ui',
    name: 'Park UI',
    kind: 'components',
    packages: ['@park-ui/'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'evergreen',
    name: 'Evergreen',
    kind: 'components',
    packages: ['evergreen-ui'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'primereact',
    name: 'PrimeReact',
    kind: 'components',
    packages: ['primereact', 'primeflex', 'primeicons'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'atlaskit',
    name: 'Atlassian Design System',
    kind: 'components',
    packages: ['@atlaskit/'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'spectrum',
    name: 'React Spectrum',
    kind: 'components',
    packages: ['@adobe/react-spectrum', '@react-spectrum/'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'baseweb',
    name: 'Base Web',
    kind: 'components',
    packages: ['baseui'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'ant-like',
    name: 'Semi / Arco / TDesign',
    kind: 'components',
    packages: ['@douyinfe/semi-ui', '@arco-design/web-react', 'tdesign-react'],
    guide: 'from-other-systems.md',
  },
  {
    id: 'misc',
    name: 'Reshaped / Geist / Gestalt / Once / Yamada / Saas / Tremor',
    kind: 'components',
    packages: [
      'reshaped',
      '@geist-ui/core',
      'gestalt',
      '@once-ui-system/core',
      '@yamada-ui/react',
      '@saas-ui/react',
      '@tremor/react',
    ],
    guide: 'from-other-systems.md',
  },
  {
    id: 'charts',
    name: 'Chart libraries',
    kind: 'charts',
    packages: [
      'recharts',
      '@mui/x-charts',
      '@nivo/',
      'chart.js',
      'react-chartjs-2',
      'victory',
      'react-apexcharts',
      'apexcharts',
      'echarts',
      'echarts-for-react',
      'highcharts',
      'highcharts-react-official',
      '@visx/',
      'd3',
    ],
    guide: 'from-other-systems.md',
  },
  {
    id: 'icons',
    name: 'Icon sets',
    kind: 'icons',
    packages: [
      'lucide-react',
      '@mui/icons-material',
      '@ant-design/icons',
      '@heroicons/react',
      'react-icons',
      '@tabler/icons-react',
      '@phosphor-icons/react',
      '@radix-ui/react-icons',
      '@chakra-ui/icons',
      'bootstrap-icons',
      'react-bootstrap-icons',
      '@fluentui/react-icons',
      '@carbon/icons-react',
      '@shopify/polaris-icons',
      '@primer/octicons-react',
      'grommet-icons',
    ],
    guide: 'from-other-systems.md',
  },
  {
    id: 'matix',
    name: 'matix/ui (already present)',
    kind: 'target',
    packages: ['@matixui/', '@stylexjs/'],
    guide: '00-matix-api.md',
  },
];

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        args[key] = next;
        i += 1;
      } else {
        args[key] = true;
      }
    } else {
      args._.push(arg);
    }
  }
  return args;
}

export function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

/** Recursively list source files under `root`, skipping build and dependency folders. */
export const STYLESHEET_EXTENSIONS = new Set(['.css', '.scss', '.sass', '.less', '.pcss']);

/**
 * Packages that a stylesheet pulls in: `@import "pkg"`, `@import url("pkg")`,
 * `@use "pkg"`, `@forward "pkg"`, `@plugin "pkg"`, and Tailwind v3 `@tailwind`
 * directives. Sass `~pkg` paths count as the package.
 */
export function parseStylesheetImports(source) {
  const found = [];
  const text = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /@(?:import|use|forward|plugin)\s+(?:url\(\s*)?["']([^"']+)["']/g;
  for (const m of text.matchAll(re)) {
    const pkg = packageOf(m[1].replace(/^~/, ''));
    if (pkg && !/^(?:https?|data):/.test(m[1])) found.push(pkg);
  }
  if (/@tailwind\s+(?:base|components|utilities)\b/.test(text)) found.push('tailwindcss');
  return found;
}

export function walkSourceFiles(root, { maxFiles = 50000, extensions = SOURCE_EXTENSIONS } = {}) {
  const files = [];
  const stack = [root];
  while (stack.length > 0 && files.length < maxFiles) {
    const dir = stack.pop();
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name) && !entry.name.startsWith('.')) {
          stack.push(join(dir, entry.name));
        }
        continue;
      }
      const dot = entry.name.lastIndexOf('.');
      if (dot === -1) continue;
      const ext = entry.name.slice(dot);
      if (!extensions.has(ext)) continue;
      if (entry.name.endsWith('.d.ts')) continue;
      files.push(join(dir, entry.name));
    }
  }
  return files;
}

/** Every package.json in the tree (root first), for monorepos. */
export function findPackageJsons(root, maxDepth = 3) {
  const found = [];
  const rootPkg = join(root, 'package.json');
  if (existsSync(rootPkg)) found.push(rootPkg);
  const stack = [{ dir: root, depth: 0 }];
  while (stack.length > 0) {
    const { dir, depth } = stack.pop();
    if (depth >= maxDepth) continue;
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory() || IGNORED_DIRS.has(entry.name) || entry.name.startsWith('.'))
        continue;
      const child = join(dir, entry.name);
      const pkg = join(child, 'package.json');
      if (existsSync(pkg)) found.push(pkg);
      stack.push({ dir: child, depth: depth + 1 });
    }
  }
  return found;
}

/** Merge dependencies and devDependencies from every package.json found. */
export function collectDependencies(root) {
  const deps = new Map();
  for (const path of findPackageJsons(root)) {
    const pkg = readJson(path);
    if (!pkg) continue;
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
      for (const [name, version] of Object.entries(pkg[field] ?? {})) {
        if (!deps.has(name))
          deps.set(name, { version, from: relative(root, path) || 'package.json' });
      }
    }
  }
  return deps;
}

/** Package name for an import specifier: `@scope/name/sub` → `@scope/name`, `pkg/sub` → `pkg`. */
export function packageOf(specifier) {
  if (
    specifier.startsWith('.') ||
    specifier.startsWith('/') ||
    specifier.startsWith('@/') ||
    specifier.startsWith('~')
  ) {
    return null;
  }
  const parts = specifier.split('/');
  if (specifier.startsWith('@')) return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
  return parts[0];
}

export function matchesSystem(packageName, system) {
  return system.packages.some((p) =>
    p.endsWith('/') || p.endsWith('-') ? packageName.startsWith(p) : packageName === p,
  );
}

export function systemFor(packageName) {
  return SYSTEMS.find((s) => matchesSystem(packageName, s)) ?? null;
}

const IMPORT_RE = /(?:^|\n)\s*import\s+(?:type\s+)?([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g;
const SIDE_EFFECT_IMPORT_RE = /(?:^|\n)\s*import\s+['"]([^'"]+)['"]/g;
const REQUIRE_RE = /require\(\s*['"]([^'"]+)['"]\s*\)/g;
const DYNAMIC_IMPORT_RE = /import\(\s*['"]([^'"]+)['"]\s*\)/g;

/**
 * Parse the imports of one file.
 * Returns [{ specifier, bindings: [{ local, imported }] }].
 * `imported` is '*' for namespace imports and 'default' for default imports.
 */
export function parseImports(source) {
  const result = [];
  for (const match of source.matchAll(IMPORT_RE)) {
    const clause = match[1].trim();
    const specifier = match[2];
    const bindings = [];
    let rest = clause;
    const nsMatch = rest.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/);
    if (nsMatch) {
      bindings.push({ local: nsMatch[1], imported: '*' });
      rest = rest.replace(nsMatch[0], '');
    }
    const braceStart = rest.indexOf('{');
    if (braceStart !== -1) {
      const braceEnd = rest.indexOf('}', braceStart);
      const inner = rest.slice(braceStart + 1, braceEnd);
      for (const part of inner.split(',')) {
        const item = part.trim().replace(/^type\s+/, '');
        if (!item) continue;
        const asMatch = item.match(/^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/);
        if (asMatch) bindings.push({ local: asMatch[2], imported: asMatch[1] });
        else if (/^[A-Za-z_$][\w$]*$/.test(item)) bindings.push({ local: item, imported: item });
      }
      rest = rest.slice(0, braceStart) + rest.slice(braceEnd + 1);
    }
    const defaultMatch = rest
      .replace(/,/g, ' ')
      .trim()
      .match(/^([A-Za-z_$][\w$]*)$/);
    if (defaultMatch) bindings.push({ local: defaultMatch[1], imported: 'default' });
    result.push({ specifier, bindings });
  }
  for (const match of source.matchAll(SIDE_EFFECT_IMPORT_RE)) {
    result.push({ specifier: match[1], bindings: [] });
  }
  for (const match of source.matchAll(REQUIRE_RE)) {
    result.push({ specifier: match[1], bindings: [] });
  }
  for (const match of source.matchAll(DYNAMIC_IMPORT_RE)) {
    result.push({ specifier: match[1], bindings: [] });
  }
  return result;
}

export function readSource(path) {
  try {
    if (statSync(path).size > 2 * 1024 * 1024) return null;
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}

export function toPosix(path) {
  return path.split(sep).join('/');
}

export function formatTable(rows, headers) {
  const widths = headers.map((h, i) =>
    Math.max(h.length, ...rows.map((r) => String(r[i] ?? '').length)),
  );
  const line = (cells) =>
    `| ${cells.map((c, i) => String(c ?? '').padEnd(widths[i])).join(' | ')} |`;
  const sepLine = `| ${widths.map((w) => '-'.repeat(w)).join(' | ')} |`;
  return [line(headers), sepLine, ...rows.map(line)].join('\n');
}
