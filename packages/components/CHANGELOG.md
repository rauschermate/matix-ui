# @matixui/components

## 0.4.0

### Minor Changes

- 47ea38e: Liquid Glass matches the macOS controls: capsule buttons with a light rim on the top and bottom edges, a clear slider thumb that bends the track while the user drags it (the bend shows only in Chromium), and thick frosted glass on cards and fields. New theme hooks set the Button radius and outline border width, the field fill, the Switch thumb fill, the Slider track and thumb, and the pill Tab radius. Other themes do not change.

### Patch Changes

- 2df0c4e: Select shows the label of the selected `SelectItem` for a long list from a server component, without `items`.
- Updated dependencies [47ea38e]
  - @matixui/tokens@0.4.0
  - @matixui/core@0.4.0

## 0.3.1

### Patch Changes

- a467dc1: Input without a prefix or suffix takes a width or flex style from `sx` in a row. Before, a wrapper kept the full width.
- c614101: Select shows the label of the selected `SelectItem` child without `items`. Field and Fieldset treat `error=""` and `error={false}` as no error.

## 0.3.0

### Minor Changes

- db0ed2a: The AI Elements use one vocabulary. This breaks code written for 0.2.0:

  - `ChainOfThought` and `Queue` take the Trace statuses `pending` `running` `done` `error` `skipped`. Replace `active` and `in-progress` with `running`, and `complete` and `completed` with `done`.
  - `duration` is in milliseconds in each component. Multiply the `duration` of `Reasoning.Root` by 1000. `labels.thoughtFor` gets milliseconds. `Subagent.Header` takes a number in milliseconds and shows it as "14s".
  - The copy part is `CopyButton` in each component. Rename `Message.CopyAction` to `Message.CopyButton`, and `MessageCopyAction` to `MessageCopyButton`.

### Patch Changes

- Updated dependencies [556c3bb]
  - @matixui/tokens@0.3.0
  - @matixui/core@0.3.0

## 0.2.0

### Minor Changes

- 546bda2: Add `Chat`, the scroll area of a conversation thread: it follows new content at the end, stops when the reader scrolls up, and has a scroll button and an empty state.
- ba0df5a: Add `PreviewCard`, `InlineCitation`, and `Context`, and add `variant` to `Progress` for a warning or destructive bar.
- 32fa08a: Add `Reasoning`, `Sources`, and `ChainOfThought`, built on `Trace`, and add `Trace.Body` for block content under a line.
- cf426e4: Add `Task`, `Plan`, and `Queue`, built on `Trace`, for the work, the plan, and the todo list of an agent. A line that joins an open `Trace.Content` now fades in.
- d44403d: Add `Terminal`, `StackTrace`, and `TestResults`: a command with its streamed output, an error with its frames, and a test run, built on `Trace` and `CodeBlock`.
- 2711e22: Add `Tool`, one tool call from its input to its result, and `Confirmation`, which asks the user to approve or deny a tool. `Trace` gets a `skipped` status.
- a7e787c: Add `Shimmer`, text with a moving light for work that runs, and `Trace`, status lines for agent steps that open into nested steps.
- aa4c6f9: Add `CodeBlock`: a block of code with a header, a copy button, line numbers, wrap, a maximum height, and diff lines.
- f666dfa: Add `Command`, a filtered list of grouped actions with icons and shortcuts, built on Base UI `Autocomplete`. `Command.Dialog` opens it as a ⌘K palette near the top of the screen. In a `Popover`, it is a property picker with a filter input.
- 3c1de55: Add dense options for app UI. `Avatar` has two small sizes, `2xs` (16px) and `xs` (20px). `Collapsible.Trigger` takes `indicator` (and `icons.indicator`) to draw a chevron that turns over while the panel is open. `Table` takes `size="sm"` for tight cell padding. The `useRowSelection` prop getters take your own props as a second argument and call your handlers before their own, so a row `onKeyDown` no longer replaces the arrow-key handler.
- 5b3217c: Add `FileTree`, the changed files of an agent as a keyboard tree; `Checkpoint`, a restore point in a thread; and `Subagent`, a run that an agent gives to a second agent.
- 648873f: Add `Menu.SubmenuRoot`, so a submenu works without Base UI imports. `Menu.SubmenuTrigger` now draws a chevron at its inline end, which `icons={{ indicator }}` replaces, and keeps its children at the start of the row. It stays highlighted while its submenu is open. Menu items now show their hover and highlight background: the focus ring style no longer removes it.
- d536794: Add `Message`: one turn of a conversation, with a user bubble, styled prose for the assistant, an avatar, and actions with copy and rating. `Tooltip.Provider` groups tooltips, so the next one opens at once.
- 519ace0: `PromptInput` takes files that the user drops on the box. They go to the same `onFiles` as a paste and the attach button, and a dashed edge shows while files are over the box.
- 742d6bf: Add `PromptInput`, the message field of a chat with attachments, tools, and a submit button that follows the reply status, and `Suggestion`, a row of one-click prompts.
- f091f38: `Reasoning.Root` measures how long the stream lasts when you pass no `duration`, and the title shows "Thought for N seconds".
- 11b7086: Add `Sidebar`, a left nav with three widths: an icon rail, icons with labels, and the full nav with collapsible sections, nested groups, and counts. A drag handle on the edge snaps between the widths, and the arrow keys step through them.

### Patch Changes

- 17ed000: Center status icons, chevrons and actions on the first text line in Trace and the AI elements that use it, including Queue and StackTrace. Align Confirmation result icons with their messages.
- 519ace0: `Chat.EmptyState` puts its children in their own group, with space above them, so suggestions need no margin of their own.
- 53091f6: `CodeBlock.Root` sets `color-scheme` from the forced appearance, else the OS setting, so `light-dark()` token colors from a highlighter follow `class="dark"` and `data-appearance="dark"`. `appearance.css` sets the new `--mtx-color-scheme` hook with the marker.
- 519ace0: In a `Suggestion.Root` with `wrap`, an item that is wider than the row wraps its text, so it does not overflow a narrow screen.
- 1828baa: Fix `sx` with a StyleX dynamic style, such as `sx={styles.tone(color)}`. Before, every part kept the class and dropped the inline value, so the style had no effect. Now each `sx` and part `*Sx` prop puts the inline value on the element and merges it with a `style` that reaches the part.
- 7a16a54: Trace: a custom icon is 12px, sits level with the text, and has a 4px gap to the title.
- Updated dependencies [53091f6]
  - @matixui/tokens@0.2.0
  - @matixui/core@0.2.0

## 0.1.2

### Patch Changes

- d2de130: `ToastProvider` no longer reads the page direction when no toast is open, so hydration does not force a style recalculation.

## 0.1.1

### Patch Changes

- 68e9261: `Calendar`, `DatePicker`, and `DateRangePicker` now share one internal calendar grid, so an app that uses more than one of them loads the grid code once.
- cba3f35: `useControllableState` keeps the same `setValue` function when the value changes, and `useRowSelection` returns a memoized result, so selection changes no longer recreate every handler.
- b9de36e: `sx()`, `sxState()`, and the `DataTable` cells make fewer small allocations on each render.
- Updated dependencies [dd5dd15]
- Updated dependencies [74854cf]
- Updated dependencies [cba3f35]
- Updated dependencies [b9de36e]
  - @matixui/tokens@0.1.1
  - @matixui/core@0.1.1
