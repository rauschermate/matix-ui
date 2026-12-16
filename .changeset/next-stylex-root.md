---
'matixui': patch
---

Take the StyleX root from `process.cwd()` in the README `babel.config.js`. Under Turbopack, `__dirname` is `/ROOT/` when `postcss.config.mjs` imports that file.
