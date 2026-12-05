#!/usr/bin/env node
import path from 'node:path';
import { parseArgs } from 'node:util';
import { add, appearance, diff, init, list, type CommandContext } from './commands';
import { loadRegistry, TARGETS, type Target } from './registry';

const HELP = `Usage: matixui <command> [options]

Commands:
  init                 Write matix.json and copy the tokens and core utilities
  add <names...>       Copy components and their dependencies into the project
  list                 List the components and charts
  diff [names...]      Compare your copies with this version of the registry
  appearance           Regenerate the light and dark appearance.css

Options:
  --cwd <dir>          Project root (default: the current directory)
  --overwrite          Replace files that differ from this version
  --all                Add every component and chart
  --dry-run            Show what would change, write nothing
  --no-install         Do not install npm packages
  --tokens <dir>       init: tokens directory
  --lib <dir>          init: core utilities directory
  --components <dir>   init: components directory
  --charts <dir>       init: charts directory
  -v, --version        Print the version
  -h, --help           Print this help
`;

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      cwd: { type: 'string' },
      overwrite: { type: 'boolean' },
      all: { type: 'boolean' },
      'dry-run': { type: 'boolean' },
      'no-install': { type: 'boolean' },
      tokens: { type: 'string' },
      lib: { type: 'string' },
      components: { type: 'string' },
      charts: { type: 'string' },
      version: { type: 'boolean', short: 'v' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  const registry = loadRegistry();
  const [command, ...names] = positionals;
  if (values.version) {
    console.log(registry.version);
    return 0;
  }
  if (values.help || !command) {
    console.log(HELP);
    return values.help ? 0 : 1;
  }

  const context: CommandContext = {
    cwd: path.resolve(values.cwd ?? process.cwd()),
    registry,
    log: (message) => console.log(message),
  };
  const options = {
    overwrite: values.overwrite,
    dryRun: values['dry-run'],
    install: !values['no-install'],
  };

  switch (command) {
    case 'init': {
      const paths: Partial<Record<Target, string>> = {};
      for (const target of TARGETS) {
        if (values[target]) paths[target] = values[target];
      }
      await init(context, { ...options, paths });
      return 0;
    }
    case 'add':
      await add(context, names, { ...options, all: values.all });
      return 0;
    case 'list':
      list(context);
      return 0;
    case 'diff':
      return diff(context, names) > 0 ? 1 : 0;
    case 'appearance':
      await appearance(context);
      return 0;
    default:
      console.error(`Unknown command "${command}".\n\n${HELP}`);
      return 1;
  }
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
