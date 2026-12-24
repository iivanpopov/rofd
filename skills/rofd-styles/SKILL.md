---
name: rofd-styles
description: ROFD styles for CSS Modules and scoped Svelte CSS. Use to name roles, resolve collisions, extract child components and model states with data or ARIA attributes.
---

# Component styles

## Semantic Naming & Redesign Test

Apply the redesign test. A role name should still fit after a change of layout, screen size or palette.

- Prefer single-word roles.
- Keep global tokens, resets, fonts and shared animations in `src/assets/styles/`. Size and color icons through the local `.icon` class.
- Name a wrapper for its group (`.author`, `.pricing`) when possible. Fall back to a structural role such as `.group` or `.body`. Reserve layout names such as `.horizontal` for primitives like `Stack` where layout is the feature.

## Resolve role collisions

When a page and a card both need `.title` in one stylesheet, choose the first applicable option.

1. Extract a child with its own scoped styles when several roles recur together (`.header`, `.title`, `.actions`).
2. For small blocks, nest under a semantic container (`.section > .title`, `.card > .header`).
3. Use a compound name (`.sectionTitle`) only when the element renders in a portal or nesting harms readability.

## Canonical Role Dictionary & Derivation

Prefer these roles when naming a new class.

| Role                 | Canonical classes                                                                     | Consolidates / usage                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Root container       | `.root`                                                                               | Top-level wrapper of every component or page (replaces `.page`, `.container`, component-named wrappers) |
| Text & labels        | `.title`, `.subtitle`, `.description`, `.label`, `.caption`, `.value`, `.empty`       | `.caption` for hints/notes; `.empty` for empty-state copy                                               |
| Structure & wrappers | `.header`, `.heading`, `.body`, `.content`, `.footer`, `.group`, `.wrapper`, `.inner` | `.heading` wraps `.title` + `.description`                                                              |
| Collections & choice | `.list`, `.item`, `.grid`, `.option`                                                  | `.item` for rows/entries/tiles; `.option` for selectable choices                                        |
| Actions & navigation | `.actions`, `.action`, `.tab`, `.link`, `.handle`                                     | `.actions` for button/control groups; `.handle` for drag/swipe grips                                    |
| Notices & statuses   | `.notice`, `.error`, `.badge`, `.indicator`                                           | `.notice` + `data-tone` for status banners/feedback; `.error` strictly for field validation text        |
| Media                | `.icon`, `.avatar`, `.artwork`, `.media`                                              | `.icon` for all icon slots (never `.actionIcon` / `.tabIcon`)                                           |

For roles outside the table, use the following conventions.

1. For compound primitives, match the primitive's API part (`.trigger`, `.popup`, `.overlay`, `.portal`, `.viewport`, `.positioner`).
2. Choose one role word for containers (`.section`, `.card`, `.panel`, `.form`, `.summary`, `.preview`, `.filters`, `.toolbar`) and one entity word for domain items (`.name`, `.meta`, `.date`, `.amount`, `.count`, `.price`).
3. Use `.actions` + `.action` (`data-variant`) for button groups. Use role names (`.close`, `.back`, `.submit`) for a single positioned layout slot.

## States & Variants (`data-*` / `aria-*`)

Use existing semantic attributes such as `aria-pressed` and `aria-selected` for styling when they already express the state. Use `data-*` for other states and variants.

| Axis                     | Attribute pattern                                              |
| ------------------------ | -------------------------------------------------------------- |
| Size                     | `data-size="md"`                                               |
| Variant                  | `data-variant="light"`                                         |
| Semantic tone            | `data-tone="error"`                                            |
| Orientation / alignment  | `data-orientation="horizontal"`, `data-align="end"`            |
| Slot side                | `data-side="start"`                                            |
| Boolean state (presence) | `data-disabled`, `data-invalid`, `data-active`, `data-loading` |

Check a state change in the rendered markup. A false presence flag must remove its `data-*` attribute.
