---
'@matixui/core': patch
'@matixui/components': patch
---

`useControllableState` keeps the same `setValue` function when the value changes, and `useRowSelection` returns a memoized result, so selection changes no longer recreate every handler.
