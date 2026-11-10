---
'@matix/tokens': patch
'@matix/components': patch
---

Raise `colors.borderStrong` to zinc-500 in both modes, so it keeps 3:1 against the page (WCAG 1.4.11). The off Switch track and the unchecked Checkbox and Radio border now use it. In dark mode, the off Switch track was near-black on a near-black card.
