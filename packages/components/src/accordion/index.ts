import { Accordion } from './accordion';

export { Accordion };

// RSC cannot read `Accordion.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const AccordionRoot: typeof Accordion.Root = Accordion.Root;
export const AccordionItem: typeof Accordion.Item = Accordion.Item;
export const AccordionHeader: typeof Accordion.Header = Accordion.Header;
export const AccordionTrigger: typeof Accordion.Trigger = Accordion.Trigger;
export const AccordionPanel: typeof Accordion.Panel = Accordion.Panel;
