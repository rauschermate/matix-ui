import { Suggestion } from './suggestion';

export { Suggestion };
export type { SuggestionRootProps, SuggestionItemProps } from './suggestion';

// RSC cannot read `Suggestion.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const SuggestionRoot: typeof Suggestion.Root = Suggestion.Root;
export const SuggestionItem: typeof Suggestion.Item = Suggestion.Item;
