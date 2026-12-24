# Domain modules

## Decide what to encapsulate

Name the operation callers need and the decisions they can delegate. A cart can expose a quantity change while keeping stock limits, discounts and totals consistent. A shared filter with no such coordination can stay in `_/components/`.

Put the module at `<lca>/_/modules/<name>/`. A single page can own one. When a second route needs the contract, lift the module to their common owner. If only a helper is shared, lift just the helper.

Expose the contract through `index.ts`. For example, `products` can expose `ProductForm` while keeping validation, mutation logic and cache updates private. The route chooses the overlay and navigation.

## Choose public entries

- **Private submodule**. A subordinate domain lives at `<parent>/modules/<child>/index.ts`. External consumers use the parent's public entry. The child can import private parent contracts when the dependency stays acyclic.
- **Transit family**. When callers need independently importable entries, give each one its own index, such as `oauth/google/index.ts` and `oauth/apple/index.ts`. Leave out the family index. Shared implementation goes in `oauth/_/`. Reserve slice names, `types`, `modules` and `_` for structure.

## Break cycles

One-way imports between visible modules are valid. For a mutual dependency, check these options in order.

1. If one domain belongs to the other, make it a private submodule.
2. If independent public entries share a core, use a transit family.
3. If a module needs a route capability such as navigation or notifications, pass it in from the route through composition or a callback. Assemble role-specific layouts there.

Trace the resulting imports through the public entries to confirm the cycle is gone.
