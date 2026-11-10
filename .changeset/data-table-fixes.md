---
'@matix/components': patch
---

Add `emptyState`, `tableProps`, and `sortLabel` to `DataTable`. Support column `meta` for alignment and cell styles. Fall back to the default body when `renderBody` returns `undefined`. Set `aria-sort="none"` and a sort button label.
