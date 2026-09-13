---
name: theme-designer
description: Analyze a visual design style and produce a matix/ui ThemeDefinition. Use when asked to create, design, or analyze a theme for the component library. Triggers on tasks involving theme creation, design style analysis, or visual language translation.
---

# Theme Designer — matix/ui

Skill for analyzing visual design styles and translating them into concrete matix/ui theme definitions. Produces a complete `ThemeDefinition` TypeScript file that can be saved directly into `packages/tokens/src/themes/`.

## When to Apply

Use this skill when:

- Creating a new prebuilt theme for matix/ui
- Analyzing a design style (e.g., "brutalist", "neomorphic", "liquid glass", "retro")
- Translating a screenshot or design reference into theme tokens
- Customizing an existing theme's visual language

## Workflow

### 1. Analyze the Design Style

Research the visual characteristics of the requested style. Identify:

| Property       | What to determine                                             |
| -------------- | ------------------------------------------------------------- |
| **Surfaces**   | Solid, semi-transparent, gradient, or textured? What opacity? |
| **Blur**       | Does the style use backdrop blur? How much?                   |
| **Borders**    | Solid, subtle, glowing, thick, none?                          |
| **Shadows**    | Sharp/deep, soft/diffuse, inner glow, none?                   |
| **Colors**     | Monochrome, vibrant, pastel, high-contrast?                   |
| **Radii**      | Sharp (0-4px), rounded (6-12px), pill (16px+)?                |
| **Typography** | Weight emphasis? Letter spacing? Size scaling?                |
| **Motion**     | Snappy, smooth, bouncy, minimal?                              |

### 2. Map to Token Groups

matix/ui has these token groups (all in `packages/tokens/src/`):

**Surface tokens** (`surface.stylex.ts`) — the primary theme lever:

- `surface.bg` — surface background (solid or semi-transparent)
- `surface.bgSubtle` — subtle surface variant
- `surface.blur` — `backdrop-filter` value (`none`, `blur(Npx)`, `blur(Npx) saturate(N)`)
- `surface.borderColor` — surface border
- `surface.borderWidth` — border width
- `surface.shadow` — surface box-shadow
- `surface.innerGlow` — inner highlight effect

**Seed tokens** (`seeds.stylex.ts`) — one per color family:

- `primary`, `destructive`, `success`, `warning`, `info`

Override a seed and the whole family follows — hover, active, tinted background
and on-color are all `color-mix()` / `oklch(from …)` expressions over it. Set a
seed in preference to listing the derived tokens; pin a derived token only where
the design needs a value the derivation won't produce.

**Color tokens** (`colors.stylex.ts`) — 28 tokens:

- Backgrounds: `bgBase`, `bgSubtle`, `bgMuted`, `bgInverse`
- Foregrounds: `fgBase`, `fgSubtle`, `fgMuted`, `fgInverse`
- Primary: `primary`, `onPrimary`, `primaryHover`, `primaryActive`
- Semantic: `destructive`, `onDestructive`, `destructiveHover`, `destructiveActive`, `destructiveBg`, `success`, `successBg`, `warning`, `warningBg`, `info`, `infoBg`
- Borders: `border`, `borderSubtle`, `borderStrong`, `borderFocus`
- Overlay: `overlay`

**Shadow tokens** (`shadows.stylex.ts`):

- Scale: `xs`, `sm`, `md`, `lg`, `xl`
- Focus rings: `ring`, `ringDestructive`

**Radii tokens** (`radii.stylex.ts`):

- Scale: `none`, `sm`, `md`, `lg`, `xl`, `2xl`, `full`

**Typography** (`typography.stylex.ts`):

- `fontSize`: xs (12px) through 5xl (48px)
- `fontWeight`: normal, medium, semibold, bold
- `lineHeight`: tight, snug, normal, relaxed
- `fontFamily`: sans, mono

**Motion** (`motion.stylex.ts`):

- Durations: instant, fast, normal, slow, slower, lazy
- Easings: enter, exit, default, spring, iOS

### 3. Produce a ThemeDefinition

Output a TypeScript file following this exact type (from `packages/tokens/src/themes/types.ts`):

```ts
interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  tokens: { light: Record<string, string>; dark: Record<string, string> };
  controls: ThemeControl[];
  presets?: Record<string, ThemePreset>;
}
```

Token keys use the `group.property` format: `colors.primary`, `surface.bg`, `shadows.md`, `radii.lg`, etc.

### 4. Define Controls

Choose controls that are meaningful for this specific style. Examples:

| Style      | Meaningful controls                                              |
| ---------- | ---------------------------------------------------------------- |
| Glass      | Blur intensity, surface opacity, border glow, tint color, radius |
| Brutalist  | Border thickness, shadow offset, primary color, contrast         |
| Neomorphic | Light source angle, depth, base color, radius                    |
| Retro      | Palette picker, pixel grid, border style                         |

Each control maps to one or more token keys via transform functions.

### 5. Create Presets

Design 3-5 named presets (color/mood variants within the style). Each should feel distinct while staying true to the style's identity.

## Rules

1. **Always provide both light AND dark mode values.** Every token in `tokens.light` should have a counterpart in `tokens.dark`.

2. **Always set `surface.blur`.** Even if the style doesn't use blur, set it to `'none'`.

3. **Verify contrast.** `fgBase` on `bgBase` must have at least 4.5:1 contrast ratio (WCAG AA). Check with a contrast checker.

4. **Degrade gracefully.** In forced-colors mode (high contrast), glass effects and semi-transparent backgrounds won't work. Ensure the theme still makes sense when surfaces become solid. Test by imagining all `surface.bg` values as their nearest opaque equivalent.

5. **Prefer CSS-only effects.** Use `backdrop-filter`, `box-shadow`, `background`, `border`, `border-radius` — no JavaScript-dependent visual effects.

6. **Mind performance.** `backdrop-filter: blur()` is GPU-intensive. Recommend reasonable blur values (8-32px). Document if the style involves multiple stacked glass layers.

7. **Use existing references.** Read `packages/tokens/src/themes/modern.ts` and `packages/tokens/src/themes/liquid-glass.ts` for concrete examples of the format, control definitions, and preset structure.

## Reference Files

- [ThemeDefinition type](../../../../packages/tokens/src/themes/types.ts)
- [Surface tokens](../../../../packages/tokens/src/surface.stylex.ts)
- [Color tokens](../../../../packages/tokens/src/colors.stylex.ts)
- [Shadow tokens](../../../../packages/tokens/src/shadows.stylex.ts)
- [Modern theme example](../../../../packages/tokens/src/themes/modern.ts)
- [Liquid Glass theme example](../../../../packages/tokens/src/themes/liquid-glass.ts)
