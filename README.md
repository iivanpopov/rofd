# ROFD (Route-Oriented Fractal Design)

ROFD is a frontend architecture for TypeScript applications with file-based routing. This repository contains the Oxlint plugin, the Stylelint config, agent skills, and two React 19 reference applications.

## Architecture Rules

- Four dependency layers: `common`, `api`, `modules`, and `app`. Each layer imports only from layers to its left, plus leaf `assets/` and generated code in `gen/` (except `common/`, which stays domain-agnostic).
- Four fractal slices: `components`, `hooks`, `lib`, and `constants`. Use the same slice names at every nesting level.
- Private internals: place private code inside `_/`. Only code inside the parent directory of `_/` can import from it.
- Route isolation: route branches in `src/app/` import only from their own subtree, ancestor `_/` slices, and lower layers.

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

| Example                       | Path                                                 | API Strategy                                                          |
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
