---
'@matix/components': patch
---

Every Button variant, IconButton, Toggle, and the DatePicker and DateRangePicker triggers have one height per size, in any font: `xs` 22px, `sm` 27px, `md` 32px, `lg` 37px. Before, `solid`, `soft`, `ghost`, `destructive`, and `link` Buttons were 2px shorter than `outline`, IconButton was 24/28/32/40px, and the date picker triggers were 36px. DatePicker and DateRangePicker get a `size` prop (`sm`, `md`, `lg`; default `md`). Pagination links are 32px.
