import { Sources } from './sources';

export { Sources };
export type {
  SourcesRootProps,
  SourcesTriggerProps,
  SourcesContentProps,
  SourcesSourceProps,
} from './sources';

// RSC cannot read `Sources.Root` from a client reference, so each part needs a named export.
export const SourcesRoot: typeof Sources.Root = Sources.Root;
export const SourcesTrigger: typeof Sources.Trigger = Sources.Trigger;
export const SourcesContent: typeof Sources.Content = Sources.Content;
export const SourcesSource: typeof Sources.Source = Sources.Source;
