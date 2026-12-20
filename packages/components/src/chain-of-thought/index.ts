import { ChainOfThought } from './chain-of-thought';

export { ChainOfThought };
export type {
  ChainOfThoughtStepStatus,
  ChainOfThoughtLabels,
  ChainOfThoughtRootProps,
  ChainOfThoughtHeaderProps,
  ChainOfThoughtContentProps,
  ChainOfThoughtStepProps,
  ChainOfThoughtSearchResultsProps,
  ChainOfThoughtSearchResultProps,
} from './chain-of-thought';

// RSC cannot read `ChainOfThought.Root` from a client reference, so each part needs a named export.
export const ChainOfThoughtRoot: typeof ChainOfThought.Root = ChainOfThought.Root;
export const ChainOfThoughtHeader: typeof ChainOfThought.Header = ChainOfThought.Header;
export const ChainOfThoughtContent: typeof ChainOfThought.Content = ChainOfThought.Content;
export const ChainOfThoughtStep: typeof ChainOfThought.Step = ChainOfThought.Step;
export const ChainOfThoughtSearchResults: typeof ChainOfThought.SearchResults =
  ChainOfThought.SearchResults;
export const ChainOfThoughtSearchResult: typeof ChainOfThought.SearchResult =
  ChainOfThought.SearchResult;
