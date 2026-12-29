---
name: rofd-sveltekit
description: SvelteKit in ROFD. Use for package imports, component props, script order, scoped styles, reactive classes, layout state, route data, form submissions and static SPAs.
---

# ROFD for SvelteKit

Target the latest stable SvelteKit 3 and Svelte 5. Use `rofd` for placement, module boundaries and object destructuring.

- For component props, script order, scoped styles, composition, reactive classes, context or dialogs, read [COMPONENTS.md](COMPONENTS.md).
- For loads, auth, submissions, cache invalidation or server boundaries, read [ROUTING.md](ROUTING.md).
- For scoped class names and state attributes, use `rofd-styles`.

## Project setup

Define `#routes/*` → `./src/routes/*` and `#common/*` → `./src/common/*` in the app's [package imports](https://svelte.dev/docs/kit/$lib). Use `#common/*` for portable slices and omit `src/lib/`.

Include the filename and extension in wildcard imports, for example `#routes/_/modules/cart/index.ts`. Vite can resolve a bare directory here even when TypeScript fails. Route-owned modules belong to `routes`, so they can import `$app/*` (including `$app/paths`, `$app/navigation`, and `$app/state`) directly. Check these imports with `svelte-check`.
