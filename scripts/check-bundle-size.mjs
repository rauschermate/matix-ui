#!/usr/bin/env node

import { readdir, stat } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

const BUDGET_BYTES = 5 * 1024; // 5KB gzipped
const COMPONENTS_DIST = 'packages/components/dist';

async function checkSizes() {
  let failed = false;
  const entries = await readdir(COMPONENTS_DIST, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const jsFile = join(COMPONENTS_DIST, entry.name, 'index.js');
    try {
      await stat(jsFile);
    } catch {
      continue;
    }

    const gzipSize = parseInt(
      execSync(`gzip -c "${jsFile}" | wc -c`).toString().trim(),
      10
    );

    const kb = (gzipSize / 1024).toFixed(2);
    const status = gzipSize > BUDGET_BYTES ? '❌ OVER' : '✅';

    console.log(`${status} ${entry.name}: ${kb} KB gzipped`);

    if (gzipSize > BUDGET_BYTES) {
      failed = true;
    }
  }

  if (failed) {
    console.error('\nBundle size budget exceeded! Max 5KB gzipped per component.');
    process.exit(1);
  }

  console.log('\nAll components within budget.');
}

checkSizes().catch((err) => {
  console.error(err);
  process.exit(1);
});
