---
'@matix/components': patch
---

Fix right-to-left layouts:

- Export `DirectionProvider` from `@matix/components/direction-provider`. Base UI reads the direction from it, not from the `dir` attribute.
- Dialog, AlertDialog, Drawer, and Popover put the close button at the inline end, so it no longer covers an RTL title.
- The ScrollArea scrollbar and corner sit at the inline end.
- Accordion triggers, Menu items, and the Slider value align to the start or end of the line.
- Calendar and DateRangePicker flip the month chevrons, and ArrowLeft moves to the next day in RTL.
