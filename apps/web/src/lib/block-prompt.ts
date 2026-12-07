const SOURCE_URL =
  'https://raw.githubusercontent.com/rauschermate/matix-ui/master/apps/web/src/app/blocks/_components';

// The app already has these, or the framework supplies them.
const PROVIDED = new Set(['react', 'react-dom', 'next']);
const IMPORT_SPECIFIER = /\bfrom\s+['"]([^'"]+)['"]/g;

export interface BlockSource {
  title: string;
  description: string;
  /** The exported React component of the block. */
  component: string;
  files: { name: string; content: string }[];
}

function npmPackages(files: BlockSource['files']): string[] {
  const names = new Set<string>();
  for (const file of files) {
    for (const [, specifier] of file.content.matchAll(IMPORT_SPECIFIER)) {
      if (specifier.startsWith('.') || specifier.startsWith('@/')) continue;
      const parts = specifier.split('/');
      const name = specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
      if (!PROVIDED.has(name)) names.add(name);
    }
  }
  return [...names].sort();
}

/** The prompt a user pastes into a coding agent to add one block to their app. */
export function blockPrompt({ title, description, component, files }: BlockSource): string {
  const usesDocsCode = files.some((file) => /from\s+['"]@\/|className=/.test(file.content));
  const downloads = files.map(
    (file) => `curl -fsSL ${SOURCE_URL}/${file.name} -o src/components/blocks/${file.name}`,
  );

  const steps = [
    'If `@matixui/components` is not in `package.json`, set up matix/ui first. Run `bunx skills add rauschermate/matix-ui --skill matix -y`, then follow the `matix` skill.',
    `Install the packages that the block imports: \`bun add ${npmPackages(files).join(' ')}\`\n   If the project uses a different package manager, use that one.`,
    `Download the source. If the project keeps its components in a different folder, use that folder.\n\n   \`\`\`bash\n   mkdir -p src/components/blocks\n   ${downloads.join('\n   ')}\n   \`\`\``,
    ...(usesDocsCode
      ? [
          'The source comes from the matix/ui docs site. Replace each import that starts with `@/`, each `className`, and each inline `style` with StyleX styles and components of this project.',
        ]
      : []),
    `Render \`<${component} />\` on a page. Replace the sample data in the file with the data of this app.`,
    'Run the typecheck. Then open the page in a browser and check the result.',
  ];

  return `Add the "${title}" block from matix/ui to this project. ${description}
matix/ui is a React design system built on StyleX and Base UI: https://github.com/rauschermate/matix-ui

${steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}`;
}
