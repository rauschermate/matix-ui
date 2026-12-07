# @matixui/components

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
- 5b3217c: Add `FileTree`, the changed files of an agent as a keyboard tree; `Checkpoint`, a restore point in a thread; and `Subagent`, a run that an agent gives to a second agent.
- d536794: Add `Message`: one turn of a conversation, with a user bubble, styled prose for the assistant, an avatar, and actions with copy and rating. `Tooltip.Provider` groups tooltips, so the next one opens at once.
- 519ace0: `PromptInput` takes files that the user drops on the box. They go to the same `onFiles` as a paste and the attach button, and a dashed edge shows while files are over the box.
- 742d6bf: Add `PromptInput`, the message field of a chat with attachments, tools, and a submit button that follows the reply status, and `Suggestion`, a row of one-click prompts.

### Patch Changes

- 519ace0: `Chat.EmptyState` puts its children in their own group, with space above them, so suggestions need no margin of their own.
- 519ace0: In a `Suggestion.Root` with `wrap`, an item that is wider than the row wraps its text, so it does not overflow a narrow screen.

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
