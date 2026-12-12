---
'@matixui/components': minor
---

Add `Menu.SubmenuRoot`, so a submenu works without Base UI imports. `Menu.SubmenuTrigger` now draws a chevron at its inline end, which `icons={{ indicator }}` replaces, and keeps its children at the start of the row. It stays highlighted while its submenu is open. Menu items now show their hover and highlight background: the focus ring style no longer removes it.
