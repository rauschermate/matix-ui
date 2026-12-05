#!/usr/bin/env node
// Checks that matix and app styles reach the page, without a browser.
//
//   node check-page.mjs http://localhost:3000     server-rendered page (Next.js)
//   node check-page.mjs --dist dist               client-rendered build (Vite)
//
// Exit code 1 if the matix CSS is missing or a StyleX class has no rule.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// App classes start with `x`; the precompiled matix classes start with `m`.
const STYLEX_CLASS = /^[xm][0-9a-z]{5,9}$/;

function escapeClass(name) {
  return name.replace(/[^a-zA-Z0-9_-]/g, (char) => `\\${char}`);
}

function filesIn(directory, extension) {
  return readdirSync(directory).flatMap((name) => {
    const file = join(directory, name);
    if (statSync(file).isDirectory()) return filesIn(file, extension);
    return file.endsWith(extension) ? [file] : [];
  });
}

// A dev server that just started compiles the first request, so wait for it.
async function fetchPage(url) {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.text();
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  console.log(`No answer from ${url} after 60 seconds. Start the dev server first.`);
  process.exit(1);
}

async function fromUrl(url) {
  const html = await fetchPage(url);
  if (html.includes('/@vite/client')) {
    console.log(
      'This is a Vite dev server. Vite renders on the client, so the HTML has no classes.\n' +
        'Run `bun run build`, then: node check-page.mjs --dist dist',
    );
    process.exit(1);
  }
  const classes = [...html.matchAll(/\sclass="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
  const hrefs = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)].map(
    (m) => m[0].match(/href="([^"]+)"/)?.[1],
  );
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  const sheets = await Promise.all(
    hrefs.filter(Boolean).map(async (href) => (await fetch(new URL(href, url))).text()),
  );
  return { classes, css: [...sheets, ...inline].join('\n'), source: url };
}

function fromDist(directory) {
  const css = filesIn(directory, '.css')
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n');
  const strings = filesIn(directory, '.js').flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(/["'`]([0-9a-z ]+)["'`]/g)].map((m) => m[1]),
  );
  // A build has no class attributes. Read the class strings from the JS instead: keep
  // strings of two or more class-like tokens, and single tokens with a digit, so plain
  // words such as "message" do not count.
  const classes = strings.flatMap((s) => {
    const tokens = s.trim().split(/\s+/);
    if (!tokens.every((t) => STYLEX_CLASS.test(t))) return [];
    return tokens.length > 1 || /\d/.test(tokens[0]) ? tokens : [];
  });
  return { classes, css, source: directory };
}

const args = process.argv.slice(2);
const target = args[0] === '--dist' ? fromDist(args[1] ?? 'dist') : await fromUrl(args[0]);

const stylexClasses = [...new Set(target.classes.filter((c) => STYLEX_CLASS.test(c)))];
const missing = stylexClasses.filter((c) => !target.css.includes(`.${escapeClass(c)}`));
const hasMatix = target.css.includes('--mtx-');
const hasStylexEntry = !/@stylex\s*;/.test(target.css);

console.log(`Checked ${target.source}`);
console.log(
  `- matix CSS: ${hasMatix ? 'found' : 'MISSING: import @matixui/components/globals.css'}`,
);
console.log(
  `- @stylex; entry: ${hasStylexEntry ? 'compiled' : 'NOT COMPILED: check the PostCSS config'}`,
);
console.log(`- StyleX classes: ${stylexClasses.length}, without a rule: ${missing.length}`);
if (stylexClasses.length === 0) {
  console.log('  No StyleX classes found. A client-rendered app needs --dist <build dir>.');
}
if (missing.length > 0) console.log(`  ${missing.slice(0, 20).join(' ')}`);

const ok = hasMatix && hasStylexEntry && stylexClasses.length > 0 && missing.length === 0;
console.log(ok ? 'OK' : 'FAILED: see references/07-troubleshooting.md in matix-migrate');
process.exit(ok ? 0 : 1);
