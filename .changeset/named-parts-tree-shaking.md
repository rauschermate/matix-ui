---
'@matix/components': patch
---

Compound part exports (`MenuRoot`, `TabsList`, and the others) no longer make Turbopack bundle the whole Base UI namespace. A dashboard with a Menu loads about 12 KB less JS.
