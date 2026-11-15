---
'@matix/components': patch
---

Drop the block padding from `DataTable`'s pagination slot.

The slot sat 8px clear of the table on top of the 8px gap the root already
provides, which read as a double gap. The gap alone now separates them.
