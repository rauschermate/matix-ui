import { ScrollArea } from './scroll-area';

export { ScrollArea };

// RSC cannot read `ScrollArea.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const ScrollAreaRoot: typeof ScrollArea.Root = ScrollArea.Root;
export const ScrollAreaViewport: typeof ScrollArea.Viewport = ScrollArea.Viewport;
export const ScrollAreaScrollbar: typeof ScrollArea.Scrollbar = ScrollArea.Scrollbar;
export const ScrollAreaThumb: typeof ScrollArea.Thumb = ScrollArea.Thumb;
export const ScrollAreaCorner: typeof ScrollArea.Corner = ScrollArea.Corner;
