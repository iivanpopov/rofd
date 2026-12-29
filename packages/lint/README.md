# @rofd/lint

This package provides an Oxlint plugin and a `rofd()` config helper for ROFD (Route-Oriented Fractal Design). It has no runtime dependencies.

## Install

```bash
pnpm add -D @rofd/lint
```

## Usage

Call `rofd()` in `vite.config.ts`. It registers the `@rofd/lint` JS plugin and enables only `rofd/*` rules, so it composes with `@iivanpopov/oxlint` or any base Oxlint config.

### SvelteKit 3 + Svelte 5

```ts
import { rofd } from "@rofd/lint"
import { sveltekit } from "@sveltejs/kit/vite"
import { defineConfig } from "vite-plus"

export default defineConfig({
  plugins: [sveltekit()],
  lint: rofd({ sveltekit: true }),
})
```

### React + TanStack Router

```ts
import { rofd } from "@rofd/lint"
import { defineConfig } from "vite-plus"

export default defineConfig({
  lint: rofd({ react: true, tanstackRouter: true }),
})
```

### Monorepo or custom base config

Pass `rofd()` as an extra config to `@iivanpopov/oxlint` and scope it to apps with `files`:

```ts
import { oxlint } from "@iivanpopov/oxlint"
import { rofd } from "@rofd/lint"
import { defineConfig } from "vite-plus"

export default defineConfig({
  lint: oxlint(
    { svelte: true },
    rofd({ files: ["apps/*/src/**/*.{ts,js,svelte}"], sveltekit: true }),
  ),
})
```

## Options

| Option           | Default | Scope                                                                                                     |
| ---------------- | ------- | --------------------------------------------------------------------------------------------------------- |
| `architecture`   | `true`  | Layer direction, route isolation, visibility, public entries, import paths, slices, constants, filenames. |
| `ts`             | `true`  | Enum bans, constant naming, const-enum style, schema names, abbreviations, and `WHY:` comments.           |
| `react`          | `false` | React 19 components, JSX and hook placement, model hooks, refs, context, and the `hooks/` slice.          |
| `tanstackRouter` | `false` | TanStack file route segments and root JSX index exception.                                                |
| `sveltekit`      | `false` | Kit routes, virtual imports, constants, Svelte script rules, and `.svelte-kit/**` ignore pattern.         |
| `files`          | none    | Scopes generated rules to matching files via an Oxlint override instead of top-level `rules`.             |
| `rules`          | none    | Extra rule overrides that merge last.                                                                     |
| `ignorePatterns` | none    | Extra ignore patterns.                                                                                    |
| `overrides`      | none    | Extra Oxlint overrides.                                                                                   |

## Route directory

Use `src/routes/` and `#routes/*` for both frameworks. In TanStack Router, set `routeFileIgnorePattern: "^_$"` to exclude private directories from route discovery.

### SvelteKit

The `sveltekit` option targets SvelteKit 3 and Svelte 5.

Keep the default Kit route directory. In `package.json`, define only the subpath imports that the app uses.

```json
{
  "imports": {
    "#routes/*": "./src/routes/*",
    "#common/*": "./src/common/*",
    "#assets/*": "./src/assets/*",
    "#api": "./generated/index.ts"
  }
}
```

`src/lib/` is optional in Kit. ROFD uses `src/common/` for portable slices and `src/routes/_/` for app infrastructure. A bare `#api` points to a generated client. Use `#api/*` for the manual layer. Route modules use the same public entries and ancestor visibility as React apps. For wildcard package imports, write explicit filenames such as `#routes/_/modules/cart/index.ts`.

The `sveltekit` option accepts Kit route files, groups, matchers in `src/params.ts`, optional and rest parameters, `hooks.client.ts`, `hooks.server.ts`, `.server.ts`, `.remote.ts`, and `.svelte.ts`. It allows local `./$types` imports.

Place Svelte components in `components/`. Kit route options (`ssr`, `csr`, `prerender`, `trailingSlash`, `config`, `actions`) keep their names and files. Exported constants in route scripts require a `constants/` slice. Module-level constant checks skip `.svelte` files because instance declarations have component lifetime.

Two rules run on `.svelte` scripts when `sveltekit: true`.

- `rofd/svelte-props-type` requires a named type for explicitly typed `$props()` declarations, for example `let { id }: Props = $props()`. Imported types such as `PageProps` work directly. Untyped declarations are skipped.
- `rofd/svelte-script-order` checks imports → types (including type-only exports) → props → state (`$state`, `$state.raw`, `$derived`, `$derived.by`, uninitialized `let` refs, `SvelteMap`/`SvelteSet`, and `@tanstack/svelte-query` factories) → functions → effects and lifecycle calls → value exports. Inside `state`, independent declarations can be interleaved freely while sources must appear before consumers. Direct and transitive dependencies may appear above their consumers, except across the `imports` and trailing `exports` boundaries. Each script is checked separately; unrecognized statements, whitespace, and nested bodies are skipped.

See the [component example](https://github.com/iivanpopov/rofd/blob/main/skills/rofd-sveltekit/COMPONENTS.md) for the full convention. Use `@rofd/stylelint` for scoped CSS.

Oxlint parses scripts only. Its visitors cannot check the file placement of a `.svelte` component that has no script. Run `svelte-check` for markup, runes, and generated types. Run a Kit build to enforce server-only imports. See the [SvelteKit skill](https://github.com/iivanpopov/rofd/blob/main/skills/rofd-sveltekit/SKILL.md).

## Constants

In `src/routes` (including route modules) and `src/common`, two rules check constants:

- `rofd/constant-naming` requires `SCREAMING_SNAKE_CASE` for static module-level constants. A private `const PAGE_SIZE = 12` can stay next to its consumer. PascalCase string enums such as `ProductSort` follow `rofd/const-enum-style`.

- `rofd/constant-placement` requires exported static data in the `constants/` slice of the owner. This includes local bindings exported through `export { ... }`. Public module indexes can re-export constants from source files.

For example, put app-wide values in `src/routes/_/constants/site.ts` and import them from `src/routes/_/lib/site.ts`.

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

Detection uses syntax. It matches literals, static arrays and objects, simple constant expressions, and `Object.freeze` around static data. Function bodies, factory calls, validation schemas, component namespaces, tests, and generated files stay outside these checks. The rules report diagnostics without moving files or rewriting imports.

## Files at the source root

Any file at the root of `src/` can import from `src/routes/_/` of the same project. This covers `main.tsx`, `router.tsx`, `client.tsx`, `server.ts`, and custom entry files. Nested files such as `src/runtime/router.tsx` do not get this exception. Root files cannot import `src/routes/docs/_/` or `src/api/_/`.

## Module discovery

The plugin detects `_/modules/` at any route depth. Modules use the `#routes/` alias and keep their own dependency rules. A module can import visible modules through public entries, plus `common`, `api`, `assets`, and `gen`. It cannot import routes or app infrastructure.

For example, `#routes/shop/_/modules/cart` is visible only inside `shop/`. A module named `cart` at another level keeps its own private files. The plugin reads each directory on disk without registering modules.

- A root index such as `src/routes/_/modules/auth/index.ts` exposes one public module. Put private submodules in `auth/modules/`.

- Without a root index, child directories with an `index.ts` file become public entries. For example, `oauth/google/index.ts` and `oauth/apple/index.ts` expose `#routes/_/modules/oauth/google` and `#routes/_/modules/oauth/apple`. Do not import `#routes/_/modules/oauth` or internal files of a provider.

- Shared `_/` code is optional and private. Standard slices, `types/`, `modules/`, and `_/` do not count as entries. A module with no public entry triggers `rofd/slice-structure`.

Slice checks follow nested entities at every level. Each multi-file entity exposes an index. There is no depth limit.

Scope generated-file ignores to the project root, such as `gen/**`. A broad `**/gen/**` pattern also skips an application route named `gen`.

## License

ISC
