# Why matix

Use this for the closing section of the report. Keep it short and true to what the
migration showed. Do not claim numbers you did not measure.

## The benefits

**Zero runtime CSS.** StyleX compiles every style at build time into atomic classes and
one static stylesheet. No `<style>` injection, no style recalculation on render, no flash
of unstyled content, no hydration mismatch from style order.

**CSS that stops growing.** Atomic classes are shared across every component and every
screen. Ten screens that use `display: flex` produce one rule. CSS size grows with the
number of distinct declarations, not with the number of components.

**Small, budgeted JavaScript.** Every component has its own entry point and a hard budget
of 5 KB gzipped, enforced in CI. Server-safe components (Badge, Card, Separator,
Skeleton, Kbd, Code, Avatar, AlertBanner, Table) ship no client JS at all.

**Accessible by default.** Behavior comes from Base UI: WAI-ARIA roles, keyboard
navigation, focus management, and screen reader semantics for every interactive part.

**Browser-native theming.** Light, dark, and forced-colors modes are CSS media queries
inside the token definitions. The browser resolves the theme before first paint. One
seed color recolors a whole family through `color-mix()` at paint time.

**Guarded agentic coding.** matix has one typed styling model. A coding agent cannot add
a global override, an `!important`, a specificity hack, a Tailwind class on an internal
element, or a runtime style object: those paths do not exist. The `sx` prop is typed
StyleX; unknown properties and invalid values fail at compile time, and platform teams
can narrow what `sx` accepts per component. Generated code stays inside the design
system by construction, and every style change is a reviewable diff in a `.styles.ts`
file instead of a class string.

**One model to reason about.** Props for intent, themes for brand, `sx` for the
exception. An agent (or a new engineer) does not have to learn a cascade contract,
a utility vocabulary, and a CSS-in-JS runtime at the same time.

## The tradeoffs (state them)

- No `className` or Tailwind on matix internals. Teams that need framework-neutral CSS
  overrides will feel that boundary.
- A smaller catalog than MUI, Ant Design, or Mantine. Gaps are listed in
  `00-matix-api.md`; the playbook composes or keeps the old component.
- Browser floor: Chrome 119, Safari 16.4, Firefox 128 (relative color syntax with
  fallbacks for the derived tokens).
- The components need only the precompiled CSS, but the app's own styles (theme,
  layout, `sx`) need the StyleX compiler in the build.
