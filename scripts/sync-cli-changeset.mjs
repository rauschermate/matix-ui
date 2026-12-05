#!/usr/bin/env node

/**
 * The `matixui` CLI bundles the source of the other packages, but it does not
 * depend on them, so changesets never releases it when only they change. Run
 * before `changeset version`: if a pending changeset releases a source
 * package and none releases the CLI, add a patch changeset for the CLI.
 */

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = 'matixui';
const SOURCES = ['@matixui/tokens', '@matixui/core', '@matixui/components', '@matixui/charts'];
const SYNC_FILE = 'matix-cli-source-sync.md';

export function releasedPackages(changeset) {
  const frontmatter = changeset.match(/^---\n([\s\S]*?)\n---/);
  if (!frontmatter) return [];
  return [...frontmatter[1].matchAll(/^\s*['"]?([^'":\s]+)['"]?\s*:/gm)].map((match) => match[1]);
}

export function syncCliChangeset(directory) {
  const released = new Set(
    readdirSync(directory)
      .filter((file) => file.endsWith('.md') && file !== 'README.md')
      .flatMap((file) => releasedPackages(readFileSync(join(directory, file), 'utf8'))),
  );
  if (released.has(CLI) || !SOURCES.some((name) => released.has(name))) return false;
  writeFileSync(
    join(directory, SYNC_FILE),
    `---\n'${CLI}': patch\n---\n\nCopy the source of this release.\n`,
  );
  return true;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const directory = fileURLToPath(new URL('../.changeset', import.meta.url));
  if (syncCliChangeset(directory)) console.log(`Added .changeset/${SYNC_FILE}.`);
}
