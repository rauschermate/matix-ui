---
'@matix/components': patch
'@matix/tokens': patch
---

Fix components under user settings and hostile page CSS:

- Forced colors: solid and destructive Button, solid Badge, the IconButton count, and the active Pagination link keep readable text. Avatar fallbacks, Tooltip text, Progress and Slider tracks, and the elevated Card stay visible. Focus rings show as a system-colour outline.
- Reduced motion: the Spinner turns at half speed, and the indeterminate Progress fills the track and pulses. The indeterminate bar now animates; before, its keyframes did not exist.
- RTL: the checked Switch thumb stays in its track, Breadcrumb and Pagination chevrons flip, and `Code` and `Code.Block` render `dir="ltr"`.
- Accordion, NavigationMenu, Collapsible, DatePicker, DateRangePicker, Calendar, and the Combobox button use the page font.
- The Slider thumb and the NavigationMenu trigger and link show a keyboard focus ring.
- The elevated Card has a faint edge in dark mode (`shadows.sm`).
- Pagination wraps in a narrow parent, and Breadcrumb and Pagination list items ignore page `li` margins.
