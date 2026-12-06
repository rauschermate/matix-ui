---
'@matixui/charts': patch
---

`BarChart` builds its bar paths and legend entries once per layout, so a hover change does less render work.
