# ROFD (Route-Oriented Fractal Design)

ROFD is a frontend architecture for TypeScript applications with file-based routing. This repository contains the Oxlint plugin, the Stylelint config, agent skills, and two React 19 reference applications.

## Architecture Rules

Use `src/routes/` and `#routes/*` across frameworks. Add directories when the first consumer needs them.

| Stack                      | Entry examples               | Oxlint config                                 |
| -------------------------- | ---------------------------- | --------------------------------------------- |
| React with TanStack Router | `__root.tsx`, `index.tsx`    | `rofd({ react: true, tanstackRouter: true })` |
| SvelteKit 3                | `+layout.svelte`, `+page.ts` | `rofd({ sveltekit: true })`                   |

- **Layers.** The main dependency direction is `common <- api <- routes`. Keep `common` portable. Manual `api` can import `common`, its own contracts, and generated code, never `routes`. Everything under `src/routes/`, including domain modules in `_/modules/`, belongs to `routes`.

- **Placement.** Find the lowest common ancestor (LCA) of the consuming routes in the physical `src/routes/` tree. Include pathless layouts and route groups such as `_authorized/` and `(group)/`. Keep shared code in `_/` at that ancestor, including the root.

- **Encapsulation.** Start with a component or topic file. A component can own its own requests, mutations, state, nested components, and `index.ts` without becoming a module. Group related domain pieces into `<ancestor>/_/modules/<name>/` when independent consumers share a domain contract that hides details or keeps operations consistent. A module does not need UI. A single route can own a module.

- **Dependencies.** Modules have the same access as a sibling component inside the same owner: they can import visible ancestor `_/`, root `#routes/_/`, `common`, `api`, `assets`, `gen`, visible public module entries, files directly under `src/` (such as `src/router.tsx`), and framework routing APIs (such as `$app/*` in SvelteKit or TanStack Router APIs in React). Never import route-defining files (`+page.svelte`, `+layout.ts`, `+server.ts`, `__root.tsx`, `index.tsx`), even from the same subtree.

- **Privacy.** Only the parent subtree can import from `_/`. Root files under `src/` can import the root `_/` of the same project. Share code between routes through ancestor internals or public module entries. Lifting a module to an ancestor removes its access to the former owner's private `_/`.

- **Fractal slices.** Repeat `components`, `lib`, and `constants` as needed. React adds `hooks`. At the third nested `components/`, review which layer owns the behavior. Depth alone does not trigger a lint error.

- **Lint vs. review.** `@rofd/lint` enforces layer direction, internal visibility, public entries, route-file isolation, import forms, and self-imports. Reviewers choose the LCA, decide whether code is portable or belongs in a module, and check for cross-file import cycles.

See the [placement guide](./skills/rofd/SKILL.md), [module boundaries](./skills/rofd/MODULES.md) and [DTO mapping guidance](./skills/rofd/API.md).

## Architecture and coding style

Use [`@rofd/lint`](./packages/lint/README.md) for structure, dependencies, and coding conventions. The core rules check ownership and dependency direction. Framework adapters handle routing, rendering, and reactive code. Reviewers decide whether code is portable and which domain owns it.

## Packages

| Package           | Path                                         | Purpose                                                                                                      |
| ----------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `@rofd/lint`      | [`packages/lint`](./packages/lint)           | Oxlint plugin and `rofd()` config helper for architecture, TypeScript, React, TanStack Router and SvelteKit. |
| `@rofd/stylelint` | [`packages/stylelint`](./packages/stylelint) | Stylelint config and rules for CSS Modules and Svelte styles.                                                |

## Agent Skills

Install the skills with the Skills CLI:

```bash
npx skills add iivanpopov/rofd
```

| Skill            | Path                                               | Scope                                                                                |
| ---------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `rofd`           | [`skills/rofd`](./skills/rofd)                     | Layers, fractal slices, modules, manual `src/api/`, and formatting boundaries.       |
| `rofd-react`     | [`skills/rofd-react`](./skills/rofd-react)         | React 19 components, compound primitives, model hooks, overlays, forms, and routing. |
| `rofd-sveltekit` | [`skills/rofd-sveltekit`](./skills/rofd-sveltekit) | Svelte 5 components, runes, Kit 3 routing, data loading, forms and static SPAs.      |
| `rofd-styles`    | [`skills/rofd-styles`](./skills/rofd-styles)       | Scoped CSS, design tokens and `data-*` states.                                       |

## Reference Examples

| Example                       | Path                                                 | Focus                                                                 |
| ----------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------- |
| `@rofd/example-react`         | [`examples/react`](./examples/react)                 | Manual `src/api/` layer with `ofetch` and TanStack Query options.     |
| `@rofd/example-react-codegen` | [`examples/react-codegen`](./examples/react-codegen) | OpenAPI codegen in `gen/api/` via `@iivanpopov/kubb` (no `src/api/`). |

## Development

```bash
pnpm install
pnpm build:packages
pnpm check
pnpm test
```

## License

ISC
