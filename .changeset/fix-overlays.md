---
'@matix/components': patch
'@matix/tokens': patch
---

Fix the overlays. Dialog and AlertDialog popups stay centred during the enter animation.
`Close` with `render` drops the corner X styles, so it can be a footer button.
Every overlay uses the `zIndex` scale, so a popup inside a modal opens above it.
The new `--mtx-overlay-backdrop-filter` hook blurs modal backdrops.
Each part of a client compound is also a named export (for example `TabsRoot`) for React Server Components.
