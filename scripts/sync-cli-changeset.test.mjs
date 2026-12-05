#!/usr/bin/env node

/**
 * Plain-node assertion tests for scripts/sync-cli-changeset.mjs:
 *
 *   node scripts/sync-cli-changeset.test.mjs
 */

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { releasedPackages, syncCliChangeset } from './sync-cli-changeset.mjs';

assert.deepEqual(
  releasedPackages(`---\n'@matixui/components': patch\n"matixui": minor\n---\n\nText: here.\n`),
  ['@matixui/components', 'matixui'],
);
assert.deepEqual(releasedPackages('No frontmatter.'), []);

function run(changesets) {
  const directory = mkdtempSync(join(tmpdir(), 'changesets-'));
  try {
    writeFileSync(join(directory, 'README.md'), '---\n@matixui/components: patch\n---\n');
    for (const [file, content] of Object.entries(changesets)) {
      writeFileSync(join(directory, file), content);
    }
    const added = syncCliChangeset(directory);
    const file = join(directory, 'matix-cli-source-sync.md');
    return { added, content: existsSync(file) ? readFileSync(file, 'utf8') : null };
  } finally {
    rmSync(directory, { recursive: true });
  }
}

const sourceOnly = run({ 'a.md': `---\n'@matixui/charts': minor\n---\n\nNew chart.\n` });
assert.equal(sourceOnly.added, true);
assert.deepEqual(releasedPackages(sourceOnly.content), ['matixui']);

assert.equal(
  run({
    'a.md': `---\n'@matixui/components': patch\n---\n\nFix.\n`,
    'b.md': `---\n'matixui': minor\n---\n\nCLI change.\n`,
  }).added,
  false,
);
assert.equal(run({}).added, false);

console.log('sync-cli-changeset tests passed');
