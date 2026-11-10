---
'@matix/tokens': patch
'@matix/components': patch
---

Button and IconButton keep the link role when `render` is a link, and infer
`nativeButton={false}` for it. Button reads new `--mtx-btn-destructive-*` hooks.
IconButton adds `count`. Badge adds the `warning` variant and forwards span
attributes. Select adds `size`. Switch adds `description`. Tabs.Tab follows the
Tabs.List variant, and Tabs.List sets `activateOnFocus` to `true` by default.
Breadcrumb.Link adds `render` and deprecates `asChild`.
