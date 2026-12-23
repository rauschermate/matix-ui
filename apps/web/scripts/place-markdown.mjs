import { cpSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../out', import.meta.url));

const files = readdirSync(`${out}/md`);
if (files.length === 0) throw new Error('The build wrote no Markdown pages.');

for (const file of files) cpSync(`${out}/md/${file}`, `${out}/docs/${file}`);
rmSync(`${out}/md`, { recursive: true });
