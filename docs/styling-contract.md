# StyleX-only styling contract

**Status:** accepted

**Decision date:** 2026-08-04

## Decision

matix/ui has one supported visual customization system: StyleX. Components own their
default visual treatment, and consumers customize them through:

- documented component props and variants;
- matix theme presets;
- custom themes created from public token sets with `stylex.createTheme()`; and
- the typed `sx` prop for deliberate per-instance overrides.

matix does not provide a parallel, framework-neutral CSS override contract. Styled
component surfaces intentionally omit root `className` as a visual escape hatch.
Generated StyleX classes, internal DOM structure, internal CSS variables, and
incidental data attributes are implementation details rather than stable styling
targets.

This is not a prohibition on customization. It is a decision to support one typed,
compile-time styling model instead of maintaining several overlapping cascade models.

## Why

matix is intended to be highly performant and visually complete out of the box. A
second override system for plain CSS, CSS Modules, and Tailwind would require a public
cascade contract: layer order, specificity guarantees, stable selectors, slot
boundaries, variable precedence, and browser-level tests for every supported path.
That work would increase API and regression surface while making component appearance
less predictable.

Keeping customization inside StyleX provides:

- one composition and conflict-resolution model;
- typed authoring and statically extracted styles;
- no runtime CSS-in-JS system;
- fewer specificity and stylesheet-order dependencies;
- a smaller public API and compatibility surface; and
- stronger control over the quality of built-in variants and themes.

The narrower contract also has a real adoption cost. Teams that require Tailwind,
CSS Modules, or arbitrary `className` integration may decide that matix is not the
right component library. That tradeoff is accepted rather than hidden behind partial
support.

## Supported surfaces

### Component props

Visual props represent intentional, reusable component states such as `variant`,
`size`, and chart fill treatment. New visual props should describe a coherent product
choice, not mirror individual CSS properties.

### Themes

Built-in themes are supported visual systems, not isolated token demonstrations.
Consumers may create custom themes from exported `defineVars` token sets with
`stylex.createTheme()`. Only documented public token sets are a compatibility
contract; internal component variables are not.

### The `sx` prop

`sx` is the expert escape hatch for per-instance visual changes. It accepts compiled
StyleX styles and is composed after internal component styles so the consumer override
wins. Consumers who author `sx` styles must configure StyleX compilation in their own
application.

The default npm setup uses matix's precompiled JavaScript and CSS and does not require
a consumer-side StyleX transform. The transform is needed only when the consumer
authors StyleX styles or custom themes.

### Layout wrappers

Application layout does not need to become part of a component's visual API. Consumers
can place a component in a wrapper for surrounding layout or use `sx` when the layout
property belongs on the component root.

### Unstyled composition points

Some compound APIs expose unstyled primitives such as a root controller, portal,
positioner, or trigger that renders a consumer-owned element. Those parts may forward
native or Base UI props, including `className`, because matix does not own their visual
treatment. This does not create a `className` override contract for styled matix
surfaces.

## Unsupported surfaces

The following are deliberately outside the compatibility contract:

- root `className` as a general override for a styled matix surface;
- plain CSS, CSS Modules, or Tailwind rules that target component internals;
- stable selectors or `data-slot` attributes created solely for external styling;
- generated StyleX class names;
- undocumented `--mtx-*` variables;
- arbitrary inline `style` as a general visual override; and
- assumptions about internal DOM nesting or element choice.

A DOM attribute or CSS variable appearing in a rendered component does not make it a
public API. It may change without a semver guarantee unless it is explicitly documented
as part of another contract, such as accessibility or component state.

Inline styles remain valid internally for genuinely dynamic values that cannot be
expressed statically, including measured positions and pointer-driven geometry. That
exception is not a second consumer styling system.

## Current implementation note

The docs site's Customize page currently offers a raw CSS-variable export. That tool
predates this decision and its generated variable names are not a versioned consumer
API. Before the exporter is presented as a supported distribution path, it should emit
StyleX theme source built from public token sets. Internal CSS variables may continue
to implement matix-owned theme presets without becoming consumer override hooks.

## Component-author rules

1. Omit root `className` from public component props when matix owns the visual root.
2. Expose `sx` consistently and compose it after all internal StyleX definitions.
3. Use visual props only for semantic, designed variants with complete state coverage.
4. Build custom and preset themes from public StyleX token sets.
5. Do not document hashed classes, internal selectors, DOM structure, or incidental
   CSS variables as override hooks.
6. Use inline styles only for values that cannot be statically represented, and keep
   that use narrowly scoped.
7. Treat any proposed non-StyleX styling surface as an architectural change requiring
   an explicit revision to this contract.

### Icon and text alignment

- Center icons and labels in single-line controls with flex or grid and
  `alignItems: 'center'`. In running prose, align an inline icon to the text
  baseline and check it at the surrounding font size.
- For a label that can wrap or has a description, center the leading icon and
  trailing actions on the **first line**. Keep the row start-aligned and center
  the glyph inside a slot one text line high.
- `1lh` uses the slot's own line height. Use it when the slot inherits the
  label's typography. If the slot sets its own font size for a `1em` icon or
  uses button defaults, derive the line height from the label's font size and
  line-height tokens, as in Trace. Avoid pixel nudges.
- Check the demo with a short label, a wrapped label and a custom icon. Compare
  the SVG center with the first line's center, including any trailing chevron.

## Reconsideration criteria

Competitor parity alone is not a reason to expand the styling surface. Reconsider this
decision only if repeated, validated consumer workflows cannot be handled with
component props, themes, `sx`, or layout wrappers, and the adoption or usability cost
is greater than the complexity and quality cost of another override system.

Delivered bundle and runtime performance are measured separately. The absence of a
framework-neutral CSS API is not evidence of performance leadership; consumer bundles
must still include compiled CSS and library-specific peers in their measurements.
