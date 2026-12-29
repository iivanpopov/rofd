# Domain modules

## Decide what to encapsulate

A domain module is an optional grouping that puts related pieces of one domain (UI, state, operations, schemas, constants, and submodules) behind a public contract. A module without UI is valid.

Start with a component or slice file. A component can own its own queries, mutations, state, nested components, and `index.ts` without becoming a module. Extract `<lca>/_/modules/<name>/` when related domain parts have independent consumers and a shared contract hides details or keeps operations consistent. Do not create a module because of file count, line count, nesting depth, or an import error.

## Placement and dependencies

Modules inside `src/routes/` belong to the `routes` layer. They follow `common <- api <- routes` and see the same owner slices and ancestor `_/` directories as sibling components, up to `src/routes/_/`. They can also import files directly under `src/` (such as `src/router.tsx`) and framework routing APIs (`$app/*` in SvelteKit, TanStack Router APIs in React), while route-defining files stay forbidden everywhere in the route tree.

When a second route needs the contract, lift the module to the LCA of its consumers in the physical `src/routes/` tree (including groups and pathless layouts). If new consumers only need a helper, lift just the helper. After lifting, re-check imports in both directions: a lifted module loses access to private slices of its former owner lower in the tree.

A single route can own a module. Same-named modules in different branches remain isolated and never share internal files.

## Choose public entries

- **Regular module**. Expose the chosen contract through `<lca>/_/modules/<name>/index.ts`. Internal files stay private and import concrete dependencies directly without importing the module's own index.
- **Private submodule**. A subordinate domain lives at `<parent>/modules/<child>/index.ts`. Only the direct parent can import its index. External consumers go through the parent contract. Children may import concrete internal files of ancestor modules without importing an ancestor's public index.
- **Transit family**. When callers need independently importable entries, give each one its own index, such as `oauth/google/index.ts` and `oauth/apple/index.ts`. Leave out the family root index. Optional shared code goes in `oauth/_/` and stays visible only inside the family. Standard slices, `types`, `modules`, and `_` never count as public entries.
- **Multi-file slice entities**. External consumers (including other files inside the same module) import through the entity's own `index.ts`.

Never create barrel index files for `_/`, `_/modules/`, `<parent>/modules/`, or an entire slice.

## Break cycles

One-way imports between visible public contracts are valid. Mutual dependencies and cycles—including cycles through public indexes and owner slices—are not. The linter checks direct self-imports (`rofd/no-self-import`), while tracing multi-file cycles across a move is a review task.

When a mutual dependency appears, check these options in order:

1. If one domain belongs to the other, make it a private submodule.
2. If independent public entries share a core, use a transit family.
3. Lift the shared helper or state to the nearest common slice below both consumers, or pass a capability via composition or a callback when keeping the module environment-agnostic helps reuse.

Trace the resulting imports in both directions to confirm no cycle remains.
