import { transformAsync } from '@babel/core';
import presetTypescript from '@babel/preset-typescript';
import stylexBabelPlugin, { type Rule } from '@stylexjs/babel-plugin';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { renderAppearanceCss } from './appearance';

function tokenSources(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...tokenSources(file));
    else if (/\.tsx?$/.test(entry.name) && !/\.(test|bench|d)\.tsx?$/.test(entry.name)) {
      files.push(file);
    }
  }
  return files.sort();
}

/**
 * Compile the copied tokens the way the documented StyleX setup compiles the
 * app: `commonJS` resolution from the project root. StyleX then hashes each
 * token file as `<package name>:<path>`, so the generated names match the
 * names in the app's own build.
 */
export async function compileTokens(cwd: string, tokensRoot: string): Promise<string> {
  const rules: Rule[] = [];
  for (const file of tokenSources(tokensRoot)) {
    const result = await transformAsync(readFileSync(file, 'utf8'), {
      filename: file,
      babelrc: false,
      configFile: false,
      cwd,
      presets: [[presetTypescript, { isTSX: file.endsWith('.tsx'), allExtensions: true }]],
      plugins: [
        [
          stylexBabelPlugin,
          {
            dev: false,
            runtimeInjection: false,
            treeshakeCompensation: true,
            unstable_moduleResolution: { type: 'commonJS', rootDir: cwd },
          },
        ],
      ],
    });
    rules.push(...((result?.metadata as { stylex?: Rule[] } | undefined)?.stylex ?? []));
  }
  return stylexBabelPlugin.processStylexRules(rules, { useLayers: false });
}

export async function appearanceCss(cwd: string, tokensRoot: string): Promise<string> {
  return renderAppearanceCss(await compileTokens(cwd, tokensRoot), {
    source: path.relative(cwd, tokensRoot).split(path.sep).join('/') || '.',
    regenerate: 'npx @matix/cli appearance',
  });
}
