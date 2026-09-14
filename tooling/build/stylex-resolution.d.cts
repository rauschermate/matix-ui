export const repoRoot: string;
export const packagesRoot: string;
export const aliases: Record<string, string[]>;
export const tokenAliases: Record<string, string[]>;
export const moduleResolution: {
  type: 'custom';
  filePathResolver: (
    importPath: string,
    sourceFilePath: string,
    aliases?: Record<string, string[]>,
  ) => string | null;
  getCanonicalFilePath: (filePath: string) => string;
};
