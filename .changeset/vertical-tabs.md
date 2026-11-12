---
'@matix/components': patch
---

Fix vertical Tabs. With `orientation="vertical"`, the list now stacks beside the panel, and the active tab shows its indicator on the inline end. Before, the vertical styles were never applied, so vertical Tabs rendered as a horizontal row.
