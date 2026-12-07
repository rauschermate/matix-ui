#!/usr/bin/env node
// Inventory the components an app imports from its current UI system(s): usage counts,
// files, props, and the matix target. Also tracks migration progress.
//
//   node inventory.mjs --root . [--json] [--progress] [--component Button]
//                      [--system mui] [--packages @acme/ui,@acme/forms]

import { existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import {
  SYSTEMS,
  collectDependencies,
  formatTable,
  matchesSystem,
  packageOf,
  parseArgs,
  parseImports,
  readSource,
  systemFor,
  toPosix,
  walkSourceFiles,
} from './lib.mjs';
import { radixNamespaceName, targetFor } from './mappings.mjs';

const args = parseArgs(process.argv.slice(2));
const root = resolve(args.root ?? process.cwd());
const deps = collectDependencies(root);

const INVENTORY_KINDS = new Set(['components', 'headless', 'charts']);
// components/ui is shadcn/ui; components/ai-elements is the AI Elements registry.
const SHADCN_PATH_RE = /(?:^|\/)components\/(ui|ai-elements)\/([a-z0-9-]+)(?:\.[jt]sx?)?$/;
const SHADCN_FILE_RE = /(?:^|\/)components\/(ui|ai-elements)\/([a-z0-9-]+)\.[jt]sx?$/;
// Packages that shadcn's and AI Elements' copied components are built on.
const SHADCN_IMPL_RE =
  /^(?:radix-ui|@radix-ui\/|class-variance-authority$|cmdk$|vaul$|input-otp$|react-day-picker$|embla-carousel|react-resizable-panels$|sonner$|recharts$|ai$|@ai-sdk\/|streamdown$|shiki$|use-stick-to-bottom$|tokenlens$|ansi-to-react$)/;

const customPackages = args.packages
  ? String(args.packages)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  : null;
const onlySystem = args.system ? String(args.system) : null;

function sourceSystemFor(specifier) {
  if (customPackages) {
    const pkg = packageOf(specifier);
    if (pkg && customPackages.some((p) => pkg === p || pkg.startsWith(p)))
      return { id: 'custom', name: pkg, pkg };
    return null;
  }
  const shadcn = specifier.match(SHADCN_PATH_RE);
  if (shadcn && (!onlySystem || onlySystem === 'shadcn')) {
    const [, dir, slug] = shadcn;
    const ai = dir === 'ai-elements';
    return {
      id: ai ? 'ai-elements' : 'shadcn',
      name: ai ? 'AI Elements' : 'shadcn/ui',
      pkg: `components/${dir}/${slug}`,
      slug,
    };
  }
  const pkg = packageOf(specifier);
  if (!pkg) return null;
  const system = systemFor(pkg);
  if (!system || !INVENTORY_KINDS.has(system.kind)) return null;
  if (onlySystem && system.id !== onlySystem) return null;
  return { id: system.id, name: system.name, pkg };
}

/** Attribute names of the JSX opening tag that starts at `start` (index of `<`). */
function attributesAt(source, start) {
  let i = start;
  while (i < source.length && !/\s|>|\//.test(source[i])) i += 1; // skip the tag name
  let depth = 0;
  let quote = null;
  let text = '';
  for (; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === '\\' && depth > 0) i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    // Comments may sit between JSX attributes; their words are not props, and an
    // apostrophe in them must not open a string.
    if (ch === '/' && source[i + 1] === '/') {
      const end = source.indexOf('\n', i);
      i = end === -1 ? source.length : end;
      if (depth === 0) text += ' ';
      continue;
    }
    if (ch === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      i = end === -1 ? source.length : end + 1;
      if (depth === 0) text += ' ';
      continue;
    }
    if (ch === '"' || ch === "'" || (ch === '`' && depth > 0)) {
      quote = ch;
      continue;
    }
    if (ch === '{') {
      depth += 1;
      continue;
    }
    if (ch === '}') {
      depth -= 1;
      continue;
    }
    if (depth === 0 && ch === '>') break;
    if (depth === 0) text += ch;
  }
  const names = [];
  for (const m of text.matchAll(/(?:^|\s)([a-zA-Z_][\w:.-]*)(?=\s*=|\s|$|\/)/g)) {
    if (m[1] !== 'children') names.push(m[1]);
  }
  return names;
}

const usage = new Map(); // key → { system, pkg, name, usages, files: Map(file → count), props: Map }
let oldBindings = 0;
const oldFiles = new Set();
let matixBindings = 0;
const matixFiles = new Set();
const matixComponents = new Map();

function record(key, meta, file, count, propNames) {
  if (!usage.has(key)) usage.set(key, { ...meta, usages: 0, files: new Map(), props: new Map() });
  const entry = usage.get(key);
  entry.usages += count;
  entry.files.set(file, (entry.files.get(file) ?? 0) + count);
  for (const p of propNames) entry.props.set(p, (entry.props.get(p) ?? 0) + 1);
}

const sources = [];
for (const file of walkSourceFiles(root)) {
  const source = readSource(file);
  if (source == null) continue;
  sources.push({ rel: toPosix(relative(root, file)), source, imports: parseImports(source) });
}

// shadcn copies its components into components/ui, and AI Elements into
// components/ai-elements. Their imports (radix-ui, cva, streamdown, …) are the
// implementation, not app usage, so the files are listed once and skipped below.
// A file there that imports @matixui and no implementation package is a migrated adapter:
// app imports of it count as matix imports.
const uiKey = (match) => (match ? `${match[1]}/${match[2]}` : null);
const uiFiles = new Map(); // "<dir>/<slug>" → { rel, adapter }
if (!customPackages && (!onlySystem || onlySystem === 'shadcn')) {
  const hasComponentsJson = existsSync(join(root, 'components.json'));
  for (const { rel, source, imports } of sources) {
    const slug = uiKey(rel.match(SHADCN_FILE_RE));
    if (!slug) continue;
    const pkgs = imports.map(({ specifier }) => packageOf(specifier) ?? '');
    const usesMatix =
      pkgs.some((p) => p.startsWith('@matixui/')) || /\bfrom\s+['"]@matixui\//.test(source);
    const usesImpl = pkgs.some((p) => SHADCN_IMPL_RE.test(p));
    if (!hasComponentsJson && !usesMatix && !usesImpl) continue;
    uiFiles.set(slug, { rel, adapter: usesMatix && !usesImpl });
  }
}
const uiRels = new Set([...uiFiles.values()].map((f) => f.rel));

for (const { rel, source, imports } of sources) {
  if (uiRels.has(rel)) continue;
  for (const { specifier, bindings } of imports) {
    const pkg = packageOf(specifier);
    const uiSlug = uiKey(specifier.match(SHADCN_PATH_RE));
    if ((pkg && pkg.startsWith('@matixui/')) || (uiSlug && uiFiles.get(uiSlug)?.adapter)) {
      matixBindings += bindings.length;
      if (bindings.length > 0) matixFiles.add(rel);
      for (const b of bindings)
        matixComponents.set(
          b.imported === 'default' ? b.local : b.imported,
          (matixComponents.get(b.imported) ?? 0) + 1,
        );
      continue;
    }
    const system = sourceSystemFor(specifier);
    if (!system) continue;
    oldBindings += bindings.length || 1;
    oldFiles.add(rel);
    if (bindings.length === 0) {
      record(
        `${system.pkg}::(side-effect import)`,
        {
          system: system.id,
          systemName: system.name,
          pkg: system.pkg,
          name: '(side-effect import)',
        },
        rel,
        1,
        [],
      );
      continue;
    }
    for (const { local, imported } of bindings) {
      let name = imported === 'default' ? local : imported;
      if (imported === '*')
        name = system.pkg.startsWith('@radix-ui/react-') ? radixNamespaceName(system.pkg) : local;
      const escaped = local.replace(/\$/g, '\\$');
      const tagRe = new RegExp(`<${escaped}(?:\\.[A-Za-z_$][\\w$]*)*(?=[\\s/>])`, 'g');
      let count = 0;
      const props = [];
      for (const m of source.matchAll(tagRe)) {
        count += 1;
        props.push(...attributesAt(source, m.index));
      }
      if (count === 0) {
        // Not JSX: a hook, a static API (message.success), a theme helper, or a type.
        const callRe = new RegExp(`\\b${escaped}(?:\\.[A-Za-z_$][\\w$]*)?\\s*\\(`, 'g');
        count = [...source.matchAll(callRe)].length;
        if (count === 0) count = 1; // imported but only referenced (e.g. passed as a prop)
      }
      const target = targetFor(system.id, system.slug ?? name);
      record(
        `${system.pkg}::${name}`,
        { system: system.id, systemName: system.name, pkg: system.pkg, name, target },
        rel,
        count,
        props,
      );
    }
  }
}

const rows = [...usage.values()].sort((a, b) => b.usages - a.usages);
const uiAdapters = [...uiFiles.values()].filter((f) => f.adapter).length;
const uiNote =
  uiFiles.size > 0
    ? `components/ui and components/ai-elements: ${uiFiles.size} copied source file(s), ${uiAdapters} of them adapters over matix. Their own imports are not counted.\n`
    : '';
const topProps = (entry, n = 8) =>
  [...entry.props.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([p, c]) => `${p}(${c})`)
    .join(' ');

if (args.component) {
  const wanted = String(args.component).toLowerCase();
  const matches = rows.filter(
    (r) => r.name.toLowerCase() === wanted || r.pkg.toLowerCase().endsWith(`/${wanted}`),
  );
  if (matches.length === 0) {
    process.stdout.write(`No usage of "${args.component}" found in ${root}.\n`);
    process.exit(0);
  }
  for (const entry of matches) {
    process.stdout.write(`# ${entry.name} from ${entry.pkg} → ${entry.target ?? ''}\n\n`);
    process.stdout.write(
      `${entry.usages} usage(s) in ${entry.files.size} file(s). Props: ${topProps(entry, 30) || '(none)'}\n\n`,
    );
    process.stdout.write(
      `${formatTable(
        [...entry.files.entries()].sort((a, b) => b[1] - a[1]).map(([f, c]) => [f, c]),
        ['File', 'Usages'],
      )}\n\n`,
    );
  }
  process.exit(0);
}

if (args.progress) {
  const total = oldBindings + matixBindings;
  const percent = total === 0 ? 0 : Math.round((matixBindings / total) * 100);
  const remaining = rows.filter((r) => !r.name.startsWith('(')).slice(0, 25);
  const report = {
    matixImports: matixBindings,
    matixFiles: matixFiles.size,
    oldImports: oldBindings,
    oldFiles: oldFiles.size,
    percentMigrated: percent,
    shadcnUiFiles: uiFiles.size,
    shadcnUiAdapters: uiAdapters,
    remaining: remaining.map((r) => ({
      name: r.name,
      pkg: r.pkg,
      usages: r.usages,
      files: r.files.size,
      target: r.target,
    })),
  };
  if (args.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(
      `matix imports: ${matixBindings} in ${matixFiles.size} file(s) · old-system imports remaining: ${oldBindings} in ${oldFiles.size} file(s) · ${percent}% migrated (by import count)\n${uiNote}\n`,
    );
    if (remaining.length > 0) {
      process.stdout.write(
        `${formatTable(
          remaining.map((r) => [r.name, r.pkg, r.usages, r.files.size, r.target ?? '']),
          ['Remaining', 'Package', 'Usages', 'Files', 'matix target'],
        )}\n`,
      );
    } else {
      process.stdout.write('Nothing left to migrate in scope.\n');
    }
  }
  process.exit(0);
}

if (args.json) {
  const report = {
    root,
    systems: [...new Set(rows.map((r) => r.system))],
    totalUsages: rows.reduce((n, r) => n + r.usages, 0),
    shadcnUiFiles: [...uiFiles.values()].map((f) => ({ file: f.rel, adapter: f.adapter })),
    components: rows.map((r) => ({
      name: r.name,
      package: r.pkg,
      system: r.system,
      usages: r.usages,
      files: [...r.files.entries()].map(([file, count]) => ({ file, count })),
      props: Object.fromEntries([...r.props.entries()].sort((a, b) => b[1] - a[1])),
      target: r.target ?? null,
    })),
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} else {
  const inventoried = SYSTEMS.filter(
    (s) => INVENTORY_KINDS.has(s.kind) && [...deps.keys()].some((d) => matchesSystem(d, s)),
  ).map((s) => s.name);
  process.stdout.write(`# matix-migrate inventory — ${root}\n\n`);
  process.stdout.write(
    `Systems considered: ${customPackages ? customPackages.join(', ') : inventoried.join(', ') || 'none from package.json (shadcn-style components/ui still scanned)'}\n`,
  );
  process.stdout.write(
    `Components found: ${rows.length} · usages: ${rows.reduce((n, r) => n + r.usages, 0)} · files touched: ${oldFiles.size}\n${uiNote}\n`,
  );
  if (rows.length === 0) {
    process.stdout.write(
      'No imports from a known UI system. Use --packages <name> for a bespoke design system.\n',
    );
  } else {
    process.stdout.write(
      `${formatTable(
        rows.map((r) => [r.name, r.pkg, r.usages, r.files.size, topProps(r), r.target ?? '']),
        ['Component', 'Package', 'Usages', 'Files', 'Props (count)', 'matix target'],
      )}\n`,
    );
    process.stdout.write(
      '\n`gap:` rows have no direct matix equivalent — see references/04-component-playbook.md § Strategies.\n',
    );
  }
}
