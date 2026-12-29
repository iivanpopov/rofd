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
      name: "Should allow modules to import common, api, assets, gen, and routes",
      filename: "/repo/src/routes/_/modules/products/components/product-card/product-card.tsx",
      code: `
        import { cn } from '#common/lib/class-name'
        import type { Product } from '#api/products'
        import { useCurrentUser } from '#routes/_/modules/auth'
        import { overlays } from '#routes/_/lib/overlays'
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
      name: "Should allow module to import root router.tsx",
      filename: "/repo/src/routes/_/modules/cart/index.ts",
      code: "import '../../../../router'",
    },
    {
      name: "Should allow branch-local module to import owner slices and root routes/_/",
      filename: "/repo/src/routes/shop/_/modules/cart/index.ts",
      code: `
        import '#routes/shop/_/lib/navigation'
        import '#routes/_/components/shell'
      `,
    },
    {
      name: "Should allow SvelteKit module to import $app/* modules",
      filename: "/repo/src/routes/(protected)/_/modules/devices/lib/device.svelte.ts",
      options: ["sveltekit"],
      code: `
        import { resolve } from '$app/paths'
        import { goto } from '$app/navigation'
        import { page } from '$app/state'
      `,
    },
    {
      name: "Should allow branch-local module and sibling component to import router.tsx and owner slices",
      filename:
        "/repo/src/routes/(protected)/$workspaceId/_/modules/policy/components/policy-form.tsx",
      code: `
        import { Link } from '@tanstack/react-router'
        import { router } from '../../../../../../../router'
        import { useWorkspace } from '../../../../../_/hooks/use-workspace'
        import { TreeRow } from '../../../components/tree-row'
        import { buildSchedule } from '../../../lib/schedule'
        import { MAX_WINDOWS } from '../../../constants/schedule'
      `,
    },
    {
      name: "Should allow sibling component in branch _/components to import router.tsx and owner slices",
      filename: "/repo/src/routes/(protected)/$workspaceId/_/components/plain-form.tsx",
      code: `
        import { Link } from '@tanstack/react-router'
        import { router } from '../../../../../router'
        import { useWorkspace } from '../../../_/hooks/use-workspace'
        import { TreeRow } from './tree-row'
        import { buildSchedule } from '../lib/schedule'
        import { MAX_WINDOWS } from '../constants/schedule'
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
      name: "Should reject route importing from test/",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "import { helper } from '../../../test/browser/helper'",
      errors: [{ messageId: "forbiddenTestImport" }],
    },
    {
      name: "Should reject module importing from test/",
      filename: "/repo/src/routes/_/modules/cart/index.ts",
      code: "import '../../../../../test/browser/helper'",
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
      name: "Should reject common and api importing $app/paths in SvelteKit",
      filename: "/repo/src/common/lib/nav.ts",
      options: ["sveltekit"],
      code: "import { resolve } from '$app/paths'",
      errors: [
        {
          messageId: "forbiddenLayerImport",
          data: { from: "common", to: "routes", source: "$app/paths" },
        },
      ],
    },
    {
      name: "Should reject api importing $app/paths in SvelteKit",
      filename: "/repo/src/api/client.ts",
      options: ["sveltekit"],
      code: "import { resolve } from '$app/paths'",
      errors: [
        {
          messageId: "forbiddenLayerImport",
          data: { from: "api", to: "routes", source: "$app/paths" },
        },
      ],
    },
    {
      name: "Should reject common importing src/router.tsx",
      filename: "/repo/src/common/lib/nav.ts",
      code: "import '../../router'",
      errors: [
        {
          messageId: "forbiddenLayerImport",
          data: { from: "common", to: "routes", source: "../../router" },
        },
      ],
    },
    {
      name: "Should reject api importing src/router.tsx",
      filename: "/repo/src/api/client.ts",
      code: "import '../router'",
      errors: [
        {
          messageId: "forbiddenLayerImport",
          data: { from: "api", to: "routes", source: "../router" },
        },
      ],
    },
  ],
})
