---
'@matixui/components': patch
---

`ToastProvider` no longer reads the page direction when no toast is open, so hydration does not force a style recalculation.
