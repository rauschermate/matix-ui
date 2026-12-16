import { Command } from './command';

export { Command };

// RSC cannot read `Command.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const CommandRoot: typeof Command.Root = Command.Root;
export const CommandInput: typeof Command.Input = Command.Input;
export const CommandList: typeof Command.List = Command.List;
export const CommandGroup: typeof Command.Group = Command.Group;
export const CommandGroupLabel: typeof Command.GroupLabel = Command.GroupLabel;
export const CommandCollection: typeof Command.Collection = Command.Collection;
export const CommandItem: typeof Command.Item = Command.Item;
export const CommandSeparator: typeof Command.Separator = Command.Separator;
export const CommandEmpty: typeof Command.Empty = Command.Empty;
export const CommandDialog: typeof Command.Dialog = Command.Dialog;
