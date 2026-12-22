# ROFD (Route-Oriented Fractal Design)

ROFD is a frontend architecture for TypeScript applications with file-based routing. This repository contains the Oxlint plugin, the Stylelint config, agent skills, and two React 19 reference applications.

## Architecture Rules

Start with `src/main.tsx` and a route in `src/app/`. Add directories when the first consumer needs them.

- **Placement.** Find the lowest common ancestor (LCA) of the consuming routes in the directory tree. Include pathless layouts and route groups such as `_authorized/` and `(group)/`. Keep shared code in the ancestor’s `_/` at every level, including `app/_/`.
- **Encapsulation.** Start with a component, hook or topic file. When several pieces enforce one business rule and callers need a small public API, group them in `<ancestor>/_/modules/<name>/`. For example, `#app/shop/_/modules/cart` can hide cart state and pricing behind cart operations. A single route can own a module.
- **Dependencies.** Modules may use visible modules through their public entries, `common`, `api`, `assets` and `gen`. Keep routes, navigation, providers and overlays outside modules. Manual `api` can use `common` and generated code. Keep `common` portable.
- **Privacy.** Only the parent subtree can import from `_/`. Files directly under `src/` can also use the same project’s `app/_/`. Routes share code through ancestor internals or public module entries. Never import another route file.
- **Fractal slices.** Repeat `components`, `hooks`, `lib` and `constants` as needed. At the third nested `components/`, revisit who owns the behavior. Depth alone never triggers a lint error.

See the [placement guide](./skills/rofd/SKILL.md), [module boundaries](./skills/rofd/MODULES.md) and [DTO mapping guidance](./skills/rofd/API.md).

## Architecture and coding style

Use [`architectureRules`](./packages/lint/README.md) to check project structure and dependencies. Add `tsRules` for TypeScript conventions including named exports, and `reactRules` for React conventions. `recommendedRules` combines all three. Reviewers still decide whether code is portable and which domain owns it.

## Packages

| Package           | Path                                         | Purpose                                                                                       |
| ----------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `@rofd/lint`      | [`packages/lint`](./packages/lint)           | Oxlint plugin and presets (`architectureRules`, `tsRules`, `reactRules`, `recommendedRules`). |
| `@rofd/stylelint` | [`packages/stylelint`](./packages/stylelint) | Stylelint config and custom CSS Modules rules.                                                |

## Agent Skills

Install the skills with the Skills CLI:

```bash
npx skills add iivanpopov/rofd
```

| Skill         | Path                                         | Scope                                                                                |
| ------------- | -------------------------------------------- | ------------------------------------------------------------------------------------ |
| `rofd`        | [`skills/rofd`](./skills/rofd)               | Layers, fractal slices, modules, manual `src/api/`, and formatting boundaries.       |
| `rofd-react`  | [`skills/rofd-react`](./skills/rofd-react)   | React 19 components, compound primitives, model hooks, overlays, forms, and routing. |
| `rofd-styles` | [`skills/rofd-styles`](./skills/rofd-styles) | Component-scoped CSS Modules, design tokens, `data-*` states, and icon imports.      |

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
