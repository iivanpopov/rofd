import { createRuleTester } from "../../lib/rule-tester"
import { routeIsolationRule } from "./route-isolation"

createRuleTester().run("route-isolation", routeIsolationRule, {
  valid: [
    {
      name: "Should allow route to import its own CSS module and own _/ slice",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: `
        import { CatalogGrid } from './_/components/catalog-grid'
        import styles from './index.module.css'
      `,
    },
    {
      name: "Should allow route to import ancestor _/ and root #routes/_/",
      filename: "/repo/src/routes/_authorized/profile/index.tsx",
      code: `
        import { overlays } from '#routes/_/lib/overlays'
        import { guard } from '../_/lib/guard'
      `,
    },
    {
      name: "Should ignore entry files outside src/routes/",
      filename: "/repo/src/main.tsx",
      code: "import { routeTree } from '#gen/route-tree.gen'",
    },
    {
      name: "Should allow SvelteKit route to import generated ./$types",
      filename: "/repo/src/routes/(protected)/devices/[deviceId=integer]/+page.ts",
      options: ["sveltekit"],
      code: "import type { PageLoad } from './$types'",
    },
    {
      name: "Should allow colocated SvelteKit route test to import its paired route module",
      filename: "/repo/src/routes/+page.server.test.ts",
      options: ["sveltekit"],
      code: "import './+page.server.ts'",
    },
  ],
  invalid: [
    {
      name: "Should reject route importing sibling route file",
      filename: "/repo/src/routes/_authorized/profile/index.tsx",
      code: "import { Route } from '#routes/_auth/route'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should reject internal component importing its own route index.tsx",
      filename: "/repo/src/routes/(catalog)/_/components/catalog-grid/catalog-grid.tsx",
      code: "import { Route } from '../../../index'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should reject route importing __root.tsx",
      filename: "/repo/src/routes/_authorized/profile/index.tsx",
      code: "import { Route } from '#routes/__root'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should enforce route isolation for routes named test and gen",
      filename: "/repo/src/routes/test/index.tsx",
      code: "import '#routes/gen/route'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should reject SvelteKit route importing sibling route component",
      filename: "/repo/src/routes/(protected)/devices/[deviceId=integer]/+page.ts",
      options: ["sveltekit"],
      code: "import '#routes/auth/+page.svelte'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should reject SvelteKit +page.ts importing sibling +page.server",
      filename: "/repo/src/routes/(protected)/devices/[deviceId=integer]/+page.ts",
      options: ["sveltekit"],
      code: "import './+page.server'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should reject SvelteKit hooks.client.ts importing route files",
      filename: "/repo/src/hooks.client.ts",
      options: ["sveltekit"],
      code: "import '#routes/+page.svelte'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should reject colocated SvelteKit route test importing unrelated route module",
      filename: "/repo/src/routes/+page.server.test.ts",
      options: ["sveltekit"],
      code: "import './+layout.ts'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should reject branch-local module importing its owning route index.tsx",
      filename: "/repo/src/routes/shop/_/modules/cart/index.ts",
      code: "import '#routes/shop/index'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should reject module importing __root.tsx",
      filename:
        "/repo/src/routes/(protected)/[workspaceId]/_/modules/policy/components/policy-form.tsx",
      code: "import '#routes/__root'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "Should reject SvelteKit module importing +page.svelte, +layout.ts, or +server.ts",
      filename:
        "/repo/src/routes/(protected)/[workspaceId]/_/modules/policy/components/policy-form.svelte.tsx",
      options: ["sveltekit"],
      code: `
        import '#routes/(protected)/[workspaceId]/+page.svelte'
        import '#routes/(protected)/+layout.ts'
        import '#routes/(protected)/[workspaceId]/+server.ts'
      `,
      errors: [
        { messageId: "forbiddenRouteImport" },
        { messageId: "forbiddenRouteImport" },
        { messageId: "forbiddenRouteImport" },
      ],
    },
  ],
})
