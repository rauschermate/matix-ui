import { InlineCitation } from './inline-citation';

export { InlineCitation };
export type {
  InlineCitationRootProps,
  InlineCitationTextProps,
  InlineCitationTriggerProps,
  InlineCitationCardProps,
  InlineCitationSourceProps,
  InlineCitationQuoteProps,
} from './inline-citation';

// RSC cannot read `InlineCitation.Root` from a client reference, so each part needs a named export.
export const InlineCitationRoot: typeof InlineCitation.Root = InlineCitation.Root;
export const InlineCitationText: typeof InlineCitation.Text = InlineCitation.Text;
export const InlineCitationTrigger: typeof InlineCitation.Trigger = InlineCitation.Trigger;
export const InlineCitationCard: typeof InlineCitation.Card = InlineCitation.Card;
export const InlineCitationSource: typeof InlineCitation.Source = InlineCitation.Source;
export const InlineCitationQuote: typeof InlineCitation.Quote = InlineCitation.Quote;
