# @rofd/lint

This package provides an Oxlint plugin and rule presets for ROFD (Route-Oriented Fractal Design) architecture, TypeScript, and React conventions. It has no runtime dependencies.

## Install

```bash
pnpm add -D @rofd/lint
```

## Usage

Register the plugin and spread the presets you need in `vite.config.ts`:

```ts
import { architectureRules, reactRules, tsRules } from "@rofd/lint/presets"
import { defineConfig } from "vite-plus"

export default defineConfig({
  lint: {
    plugins: ["oxc", "typescript", "unicorn", "react", "import"],
    jsPlugins: [{ name: "rofd", specifier: "@rofd/lint" }],
    rules: {
      ...architectureRules,
      ...tsRules,
      ...reactRules,
    },
  },
})
```

## Presets

| Preset              | Rules Included                                                                                                                                                                                                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `architectureRules` | Layer direction (`common <- api <- modules <- app`), `no-unknown-layer`, `_/` internal visibility, module and multi-file slice boundaries, `no-self-import`, route isolation, `#` import aliases, fractal slices, `slice-content`, `constant-placement`, barrel bans, `kebab-case` filenames, `import/no-cycle`. |
| `tsRules`           | `no-default-export` (except `*.config.*`), `only-why-comments`, `no-inline-type-export`, `explicit-length-check`, `no-ts-enum`, `constant-naming`, `const-enum-style`, `handler-naming`, `naming-abbreviations`, `schema-naming`, `ref-naming`, plus TypeScript, import, and arrow-function rules.               |
| `reactRules`        | `no-context-provider`, `no-react-default-import`, `component-props-type`, `one-component-per-file`, `no-jsx-ternary`, `no-hook-destructuring`, `model-hook-structure`, `hook-section-order`, plus React 19 `use` and hooks rules.                                                                                |
| `recommendedRules`  | Combines `architectureRules`, `tsRules`, and `reactRules`.                                                                                                                                                                                                                                                       |

`rofd/no-default-export` moved from `architectureRules` to `tsRules`. Users of `recommendedRules` keep the same export check. Override this rule for files where a framework requires a default export.

## Constants

In `src/app` (including route modules) and `src/common`, the two presets check different parts of the convention.

- `rofd/constant-naming` requires `SCREAMING_SNAKE_CASE` for static module-level constants. A private `const PAGE_SIZE = 12` can stay next to its consumer. PascalCase string enums such as `ProductSort` follow `rofd/const-enum-style`.
- `rofd/constant-placement` requires exported static data in the owner's `constants/` slice. This includes local declarations exported later via `export { ... }`. Public module indexes may re-export constants from their source files.

For example, keep app-wide values in `src/app/_/constants/site.ts` and import them from helpers in `src/app/_/lib/site.ts`.

```ts
export const APP_NAME = "Kanjou"
export const DOCS_ROUTE = "/docs"
export const DOCS_IMAGE_ROUTE = "/og/docs"
export const SEARCH_ROUTE = "/search.json"
export const GIT_CONFIG = {
  user: "iivanpopov",
  repo: "kanjou",
  branch: "main",
} as const
```

Detection uses syntax. It recognizes literals, static arrays and objects, simple constant expressions, and `Object.freeze` around static data. Function bodies, factory calls, validation schemas, component namespaces, tests and generated files are outside these checks. The rules report diagnostics without moving files or rewriting imports.

## Files at the source root

Any file directly under `src/` can import from its own project's `src/app/_/` without configuration. This covers `main.tsx`, `router.tsx`, `client.tsx`, `server.ts` and custom filenames. The exception does not extend to nested files such as `src/runtime/router.tsx`, or grant access to `src/app/docs/_/` or `src/api/_/`.

## Migrating from 0.1.x

Move each `src/modules/<name>/` to the nearest shared route’s `_/modules/<name>/`. For app-wide modules, replace imports such as `#modules/auth` with `#app/_/modules/auth`. Remove the old `#modules/*` alias once all imports use `#app/*`.

The `no-default-export` rule now belongs to `tsRules`. Projects using only `architectureRules` can enable `rofd/no-default-export` explicitly to keep that check.

## Module discovery

The plugin recognizes `_/modules/` at any route depth. Modules use the `#app/` alias and retain their own dependency rules. A module can import other visible modules through their public entries, plus `common`, `api`, `assets` and `gen`. It cannot import routes or app infrastructure.

For example, `#app/shop/_/modules/cart` is visible only within `shop/`. A module named `cart` at another level has its own private implementation. The plugin reads each directory on disk without registration.

- A root index such as `src/app/_/modules/auth/index.ts` exposes one public module. Private submodules belong in `auth/modules/`.
- Without a root index, direct children with their own index files become public entries. For example, `oauth/google/index.ts` and `oauth/apple/index.ts` expose `#app/_/modules/oauth/google` and `#app/_/modules/oauth/apple`. Importing `#app/_/modules/oauth` or a provider's internal files is forbidden.
- Shared `_/` code is optional and private. The standard slices, `types/`, `modules/` and `_/` never count as entries. A module with no public entry triggers `rofd/slice-structure`.

The slice checks follow nested entities at every level. Each multi-file entity exposes an index. There is no depth limit.

Scope generated-file ignores to the project root (for example `gen/**`). A broad `**/gen/**` pattern would also skip an application route named `gen`.

## License

ISC
