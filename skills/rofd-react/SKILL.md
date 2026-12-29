---
name: rofd-react
description: React in ROFD. Use for model hooks, compound controls, animated overlays, TanStack Router loaders and search state, or TanStack Query cache updates and mutations.
---

# React in ROFD

Use `rofd` for placement, modules, endpoint contracts and object destructuring. React adds a `hooks/` slice. Keep JSX and compound component exports in `components/`. Keep private `*Context` objects in the component’s `lib/`.

## Decide whether to extract a model hook

- Keep presentation, local DOM mechanics, simple interactions and layout composition in the component.
- Extract a model hook when one container coordinates a validated form and mutation, queries driven by the URL, or behavior across sections.
- Keep a form's model in `components/<form>/hooks/use-<form>.ts`. Lift shared behavior to the owner's `hooks/` only when another consumer needs it.

Prefer narrow inputs for reusable modules (an ID, an entity, or a completion callback) to keep them easy to test and compose. Modules are part of `routes`, so they can also use TanStack Router APIs and `src/router.tsx` directly when appropriate—just never import a route-defining file. Leave visual props, scroll refs and drag interactions with the component.

Return named objects from custom hooks. Group container results by role (`refs`, `state`, `queries`, `mutations`, `functions`, `features`). Keep individual capabilities flat. Around 120–150 lines, split the model by responsibility. Move pure computations to `lib/`, independent sections to child containers and complex mechanics such as debounced saves to dedicated hooks.

## Composition and data

- For controls, icons, compound components, context or dialog lifecycles, read [COMPONENTS.md](COMPONENTS.md).
- For TanStack Router or TanStack Query, read the relevant section of [ROUTING.md](ROUTING.md). Apply each library's conventions only where it is installed.
- For CSS Module roles and state attributes, use `rofd-styles`.
