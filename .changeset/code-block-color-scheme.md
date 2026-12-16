---
'@matixui/tokens': patch
'@matixui/components': patch
'matixui': patch
---

`CodeBlock.Root` sets `color-scheme` from the forced appearance, else the OS setting, so `light-dark()` token colors from a highlighter follow `class="dark"` and `data-appearance="dark"`. `appearance.css` sets the new `--mtx-color-scheme` hook with the marker.
