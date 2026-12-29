---
name: rofd
description: ROFD placement and dependency rules. Use to find a shared owner, design module boundaries, break import cycles, organize API contracts, choose between property access and destructuring or separate domain logic from presentation.
---

# Route-Oriented Fractal Design

## Find the owner

1. Identify the real consumers. Check the nearest component or module, ancestor slices, and `src/common/` for an owner before adding a new unit.
2. Keep a private implementation with the narrowest owner that covers all consumers. A component can own its own requests, mutations, state, nested components, and `index.ts` without becoming a module.
3. Group related domain pieces into a module (`<lca>/_/modules/<name>/`) when independent consumers share a public contract that hides details or keeps operations consistent—not because of file count, nesting depth, or a lint error.
4. For route-owned code shared across routes, find the lowest common ancestor (LCA) in the physical `src/routes/` tree, including pathless layouts and groups. Place the shared unit in `<lca>/_/<slice>/`. Use layer aliases across layers and `#routes/_/*` when reaching root `src/routes/_/` from a branch.
5. Put portable code in `src/common/<slice>/` only if another product could use it unchanged. Never move product code to `common` just to satisfy the linter. A money formatter accepts currency and locale. The product chooses them.

A container without an index uses `_/` for private code shared by its children. A unit with its own `index.ts` holds private slices directly. Files directly under `src/` can also use their project's `src/routes/_/`.

At the third nested `components/`, check whether a child owns an independent workflow or serves other consumers. Keep a purely visual child local regardless of depth.

## Choose a slice

| What the owner exposes                                  | Where it belongs                         |
| ------------------------------------------------------- | ---------------------------------------- |
| UI                                                      | `components/`                            |
| Static values, string enums and view maps               | `constants/<topic>.ts`                   |
| Functions, classes, computed runtime values and schemas | `lib/<topic>.ts`                         |
| Domain types                                            | Beside the declaration that defines them |
| Generic utility types and ambient declarations          | `src/common/types/`                      |

Group related operations under a domain noun. At roughly 150–250 lines, look for independent topics. For example, `constants/site.ts` holds site metadata and `lib/site.ts` builds URLs.

Keep a schema private to its form or route until a second file uses it. Then lift it to the nearest shared `lib/<topic>.ts`. Name its inferred type only when referenced. Keep enum wire values intact and add a view map only for extra metadata such as icons or tones.

Keep unit tests beside their source and browser tests under `test/`. Change generated output through the generator or its inputs.

## Object destructuring

Prefer direct property access inside functions. Keep the owner visible when reading related fields, as in `state.attached` and `state.binding.mode`. Reach for destructuring when it adds meaning, such as applying defaults, collecting rest props or unpacking model groups.

## Presentation boundary

Return raw domain values and validation message keys. Format single fields at render time. For heterogeneous display lists or localized search and sorting, use a pure presentation mapper that accepts the current locale and translator. Translate imperative notifications at the call site.

Use positive boolean names and `is`, `has`, `can` or `should` for predicates. Use full entity names in collection callbacks.

## Specialized decisions

- For a public domain API, submodules, transit families or cyclic imports, read [MODULES.md](MODULES.md).
- For manual endpoints, transport configuration or mapping DTOs from any client, read [API.md](API.md).
- For React model hooks, compound UI or TanStack Router and Query, use `rofd-react`.
- For Svelte component structure, reactive classes, layout state or Kit data flow, use `rofd-sveltekit`.
- For CSS Modules or scoped Svelte class roles and state attributes, use `rofd-styles`.

Before finishing a move, trace each changed import. Every consumer must be inside the owner's visibility boundary and access only the public contract of other units.
