---
'@matix/components': patch
---

A `className` that reaches a styled part, from Base UI `render` composition or a
`{...stylex.props()}` spread, is added to the part's classes and no longer
replaces them. `Collapsible.Trigger` drops its own look when it gets `render`, so
`render={<Button />}` keeps the Button look.

Tabs.List scrolls on the inline axis instead of overflowing a narrow parent.
Tabs.Tab shows a focus ring, inherits the font, and has no underline as a link.

Menu.Popup scrolls inside the available height. Menu.Item has no underline as a
link.

Select mutes its placeholder, keeps a long value on one line with an ellipsis,
and has an explicit height like Input.

Input applies root `sx` to the bordered wrapper when it has a prefix or suffix.
A long adornment takes at most 40% of the field.

The Table scroll box, Badge, Accordion, and Menu items size as `border-box`.
Table body cells align to the start edge.

Long words wrap in Card, AlertBanner, Field, Dialog, AlertDialog, Drawer, Toast,
Checkbox, Radio, and Switch text. Dialog, AlertDialog, and Drawer titles keep
clear of the close button.
