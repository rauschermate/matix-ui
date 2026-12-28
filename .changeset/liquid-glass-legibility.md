---
'@matixui/tokens': minor
'@matixui/components': patch
---

Liquid Glass text is legible over any photo: muted text, placeholders, and chart labels have a contrast of at least 4.5:1 on a surface or a field, also over a black or a white backdrop. The theme follows `prefers-reduced-transparency: reduce` (solid surfaces, no blur) and `prefers-contrast: more` (solid surfaces, visible borders, a darker primary). Unchecked Checkbox, Radio, and Switch controls have a visible boundary. The dark `soft` Button and the pressed Toggle stand out from the surface. The selected option of Select and Combobox is easier to read. A theme can set the new hooks `--mtx-check-border-color`, `--mtx-primary-text`, `--mtx-toggle-pressed-bg`, `--mtx-toggle-pressed-border-color`, and `--mtx-kbd-separator-color`. Other themes do not change.
