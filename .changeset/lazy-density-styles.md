---
'@matixui/core': patch
---

`MatixProvider` now computes each density style on first use, so a bundler can remove the density tables and token imports from apps that only use `useMatixConfig`.
