---
'@matix/core': patch
'@matix/components': patch
'@matix/charts': patch
---

Ship each package's own CSS once. `@matix/components/globals.css` and
`@matix/charts/globals.css` now import the core and token sheets instead of a copy of
them, so an app that uses both loads the tokens one time. The import lines stay the same.

Prefix the precompiled atomic classes with `m`, so an app `sx` value that matches a matix
value no longer shares a class with a different specificity. Rank one property the same
in every package sheet.
