import { createRuleTester } from "../../lib/rule-tester"
import { layerBoundariesRule } from "./layer-boundaries"

createRuleTester().run("layer-boundaries", layerBoundariesRule, {
  valid: [
    {
      name: "Should allow common to import common",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import { cn } from '#common/lib/class-name'",
    },
    {
      name: "Should allow api to import common, gen, and api",
      filename: "/repo/src/api/products/$id.ts",
      code: `
        import { toResult } from '#common/lib/result'
        import type { ProductDto } from '#gen/api/dto'
        import { apiClient } from '../_/client'
      `,
    },
    {
      name: "Should allow modules to import common, api, assets, gen, and other modules",
      filename: "/repo/src/routes/_/modules/products/components/product-card/product-card.tsx",
      code: `
        import { cn } from '#common/lib/class-name'
        import type { Product } from '#api/products'
        import { useCurrentUser } from '#routes/_/modules/auth'
        import logo from '#assets/images/logo.svg'
        import type { GenDto } from '#gen/api/dto'
      `,
    },
    {
      name: "Should allow routes to import common, api, modules, and routes",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: `
        import { Button } from '#common/components/button'
        import { productsQueryOptions } from '#api/products'
        import { ProductCard } from '#routes/_/modules/products'
        import { overlays } from '#routes/_/lib/overlays'
      `,
    },
    {
      name: "Should allow main.tsx to import any application layer",
      filename: "/repo/src/main.tsx",
      code: `
        import { initApi } from '#api/client'
        import { createQueryClient } from '#routes/_/lib/query'
        import { routeTree } from '#gen/route-tree.gen'
        import { getAuthToken } from '#routes/_/modules/auth'
      `,
    },
    {
      name: "Should skip generated files in gen/",
      filename: "/repo/gen/route-tree.gen.ts",
      code: "import { Route } from '../src/routes/__root'",
    },
    {
      name: "Should allow SvelteKit route to import $app/state",
      filename: "/repo/src/routes/+error.svelte",
      options: ["sveltekit"],
      code: "import { page } from '$app/state'",
    },
    {
      name: "Should allow SvelteKit remote module in routes/_/lib to import #api",
      filename: "/repo/src/routes/_/lib/profile.remote.ts",
      options: ["sveltekit"],
      code: "import '#api'",
    },
  ],
  invalid: [
    {
      name: "Should reject common importing api",
      filename: "/repo/src/common/lib/helper.ts",
      code: "import { apiClient } from '#api/client'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject common importing modules",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import { ProductCard } from '#routes/_/modules/products'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject common importing routes",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import { overlays } from '#routes/_/lib/overlays'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject common importing gen",
      filename: "/repo/src/common/lib/helper.ts",
      code: "import type { RouteTree } from '#gen/route-tree.gen'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject common importing assets",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import logo from '#assets/logo.svg'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject api importing modules",
      filename: "/repo/src/api/auth/me.ts",
      code: "import { getAuthToken } from '#routes/_/modules/auth'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject api importing routes",
      filename: "/repo/src/api/auth/me.ts",
      code: "import { overlays } from '#routes/_/lib/overlays'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject modules importing routes",
      filename: "/repo/src/routes/_/modules/products/components/product-card/product-card.tsx",
      code: "import { overlays } from '#routes/_/lib/overlays'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject modules importing root router.tsx",
      filename: "/repo/src/routes/_/modules/cart/index.ts",
      code: "import '../../../../router'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject branch-local module importing branch-local _/lib",
      filename: "/repo/src/routes/shop/_/modules/cart/index.ts",
      code: "import '#routes/shop/_/lib/navigation'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject branch-local module importing root routes/_/components",
      filename: "/repo/src/routes/shop/_/modules/cart/index.ts",
      code: "import '#routes/_/components/shell'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject branch-local module importing its owning route file",
      filename: "/repo/src/routes/shop/_/modules/cart/index.ts",
      code: "import '#routes/shop/index'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject route importing from test/",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "import { helper } from '../../../test/browser/helper'",
      errors: [{ messageId: "forbiddenTestImport" }],
    },
    {
      name: "Should reject common importing SvelteKit hooks.client.ts",
      filename: "/repo/src/common/lib/session.ts",
      options: ["sveltekit"],
      code: "import '../../hooks.client.ts'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "Should reject SvelteKit module importing $app/navigation",
      filename: "/repo/src/routes/(protected)/_/modules/devices/lib/device.svelte.ts",
      options: ["sveltekit"],
      code: "import '$app/navigation'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
  ],
})
