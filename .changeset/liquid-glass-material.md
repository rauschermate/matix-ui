---
'@matixui/tokens': minor
'@matixui/components': minor
---

Liquid Glass uses one material on all surfaces. Sidebar and Calendar read the new `--mtx-panel-bg` and `--mtx-panel-backdrop-filter` hooks. The Select, DatePicker, and DateRangePicker triggers, Combobox, and NumberField read `--mtx-field-bg` and `--mtx-field-backdrop-filter`, as Input does. A control, Card, or Table inside a surface has no blur of its own, and a Table inside a Card has no second fill under Liquid Glass. Toggle follows `--mtx-btn-radius`.

A ghost Card has no fill, no blur, and no shadow. Before, it kept the shadow and the blur of the theme.
