---
'@matixui/components': patch
---

`Calendar`, `DatePicker`, and `DateRangePicker` now share one internal calendar grid, so an app that uses more than one of them loads the grid code once.
