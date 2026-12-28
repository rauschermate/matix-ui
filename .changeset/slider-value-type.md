---
'@matixui/components': patch
---

The Slider `onValueChange` and `onValueCommitted` types follow the type of `value` or `defaultValue`: a number for a number, an array for a range. `onValueChange={setVolume}` now compiles without a cast.
