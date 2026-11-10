---
'@matix/tokens': patch
---

The hook stylesheets of the bundled themes (`themes/<id>.css`) follow the OS dark mode, `class="dark"` / `class="light"`, and `data-appearance`, the same as `appearance.css`. Before, they switched on `data-appearance="dark"` only.
