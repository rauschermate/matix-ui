---
'@matixui/components': patch
---

Fix `sx` with a StyleX dynamic style, such as `sx={styles.tone(color)}`. Before, every part kept the class and dropped the inline value, so the style had no effect. Now each `sx` and part `*Sx` prop puts the inline value on the element and merges it with a `style` that reaches the part.
