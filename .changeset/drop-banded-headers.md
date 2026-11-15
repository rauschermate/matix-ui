---
'@matix/components': minor
---

Remove `Table`'s `headerVariant` prop, and set header weight to 600.

`headerVariant="banded"` was the only value that did anything — `plain` had
already become the default — and it carried a second header look through every
theme for one opt-in style.

The five custom properties it set are still there, so the banded look is a few
lines of `sx`:

```tsx
const banded = stylex.create({
  head: {
    '--mtx-table-head-bg': 'var(--mtx-colors-bgSubtle)',
    '--mtx-table-header-color': 'var(--mtx-colors-fgMuted)',
    '--mtx-table-header-size': '0.75rem',
    '--mtx-table-header-case': 'uppercase',
    '--mtx-table-header-tracking': '0.05em',
  },
});

<Table sx={banded.head}>…</Table>;
```

Headers now render at weight 600 rather than 500.
