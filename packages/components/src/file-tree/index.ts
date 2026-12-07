import { FileTree } from './file-tree';

export { FileTree };
export type { FileTreeRootProps, FileTreeItemProps } from './file-tree';

// RSC cannot read `FileTree.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const FileTreeRoot: typeof FileTree.Root = FileTree.Root;
export const FileTreeFolder: typeof FileTree.Folder = FileTree.Folder;
export const FileTreeFile: typeof FileTree.File = FileTree.File;
export const FileTreeIcon: typeof FileTree.Icon = FileTree.Icon;
export const FileTreeName: typeof FileTree.Name = FileTree.Name;
export const FileTreeActions: typeof FileTree.Actions = FileTree.Actions;
