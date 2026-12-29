---
"@rofd/lint": minor
"@rofd/stylelint": patch
---

Remove `modules` as a separate architectural layer so route-owned `_/modules/` directories belong to `routes` (`common <- api <- routes`).

- Modules at any route depth can import visible owner and ancestor `_/` slices, `src/` root files (such as `src/router.tsx`), and SvelteKit `$app/*` APIs, matching sibling components.
- Removed the module-only `preferCrossModuleAlias` check from `rofd/import-paths`: modules follow the same path rules as ordinary slices in `routes` (aliases required across layers and from branches to root `src/routes/_/`).
- Simplified `rofd/module-boundaries` diagnostics to point to the public `index.ts` boundary and dropped unused `sveltekit` options from `rofd/import-paths` and `rofd/module-boundaries`.
- Removed redundant `FORBIDDEN_DUMP_BASENAMES` (`rofd/slice-structure`), `typoScheme` (`rofd/schema-naming`), `avoidReferenceSuffix` (`rofd/ref-naming`), and `legacyModulesDirectory` (`rofd/slice-structure`) checks, plus `src/rules/svelte/script-order.integration.test.ts`.
- Preserved `internal-visibility`, `route-isolation`, `module-boundaries`, `no-barrel-files`, `no-self-import`, `no-unknown-layer`, `constant-placement`, `constant-naming`, and `filename-case` restrictions.
- `@rofd/stylelint`: removed the `data-ui-size` check from `rofd/data-attribute-style`.
