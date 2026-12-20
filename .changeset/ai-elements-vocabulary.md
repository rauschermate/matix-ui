---
'@matixui/components': minor
---

The AI Elements use one vocabulary. This breaks code written for 0.2.0:

- `ChainOfThought` and `Queue` take the Trace statuses `pending` `running` `done` `error` `skipped`. Replace `active` and `in-progress` with `running`, and `complete` and `completed` with `done`.
- `duration` is in milliseconds in each component. Multiply the `duration` of `Reasoning.Root` by 1000. `labels.thoughtFor` gets milliseconds. `Subagent.Header` takes a number in milliseconds and shows it as "14s".
- The copy part is `CopyButton` in each component. Rename `Message.CopyAction` to `Message.CopyButton`, and `MessageCopyAction` to `MessageCopyButton`.
