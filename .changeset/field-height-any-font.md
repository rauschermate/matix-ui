---
'@matix/components': patch
---

Input, Select, Combobox, and NumberField heights no longer change with the font. They use `line-height: 1`, and Input, Combobox, and NumberField set an explicit height from the size tokens. An `md` Input, Select, and `outline` Button are all 32px (`sm` 27px, `lg` 37px). Combobox and NumberField are 32px. Before, an `md` Input was 35px with the system font and 36px–39px with Geist, and NumberField was 36px.
