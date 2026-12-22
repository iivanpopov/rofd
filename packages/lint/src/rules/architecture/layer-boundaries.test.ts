import { createRuleTester } from "../../lib/rule-tester"
import { layerBoundariesRule } from "./layer-boundaries"

const ruleTester = createRuleTester()

ruleTester.run("layer-boundaries", layerBoundariesRule, {
  valid: [
    {
      name: "common imports common",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import { cn } from '#common/lib/class-name'",
    },
    {
      name: "api imports common, gen, and api",
      filename: "/repo/src/api/products/$id.ts",
      code: `
        import { toResult } from '#common/lib/result'
        import type { ProductDto } from '#gen/api/dto'
        import { apiClient } from '../_/client'
      `,
    },
    {
      name: "modules imports common, api, assets, gen, and other modules",
      filename: "/repo/src/app/_/modules/products/components/product-card/product-card.tsx",
      code: `
        import { cn } from '#common/lib/class-name'
        import type { Product } from '#api/products'
        import { useCurrentUser } from '#app/_/modules/auth'
        import logo from '#assets/images/logo.svg'
        import type { GenDto } from '#gen/api/dto'
      `,
    },
    {
      name: "app imports common, api, modules, app, assets, gen",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: `
        import { Button } from '#common/components/button'
        import { productsQueryOptions } from '#api/products'
        import { ProductCard } from '#app/_/modules/products'
        import { overlays } from '#app/_/lib/overlays'
      `,
    },
    {
      name: "main.tsx imports any application layer",
      filename: "/repo/src/main.tsx",
      code: `
        import { initApi } from '#api/client'
        import { createQueryClient } from '#app/_/lib/query'
        import { routeTree } from '#gen/route-tree.gen'
        import { getAuthToken } from '#app/_/modules/auth'
      `,
    },
    {
      name: "gen files are skipped",
      filename: "/repo/gen/route-tree.gen.ts",
      code: "import { Route } from '../src/app/__root'",
    },
  ],
  invalid: [
    {
      filename: "/repo/src/app/_/modules/cart/index.ts",
      code: "import '../../../../router'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      filename: "/repo/src/app/shop/_/modules/cart/index.ts",
      code: "import '#app/shop/_/lib/navigation'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      filename: "/repo/src/app/shop/_/modules/cart/index.ts",
      code: "import '#app/_/components/shell'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      filename: "/repo/src/app/shop/_/modules/cart/index.ts",
      code: "import '#app/shop/index'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "common cannot import api",
      filename: "/repo/src/common/lib/helper.ts",
      code: "import { apiClient } from '#api/client'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "common cannot import modules",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import { ProductCard } from '#app/_/modules/products'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "common cannot import app",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import { overlays } from '#app/_/lib/overlays'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "common cannot import gen",
      filename: "/repo/src/common/lib/helper.ts",
      code: "import type { RouteTree } from '#gen/route-tree.gen'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "common cannot import assets",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import logo from '#assets/logo.svg'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "api cannot import modules",
      filename: "/repo/src/api/auth/me.ts",
      code: "import { getAuthToken } from '#app/_/modules/auth'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "api cannot import app",
      filename: "/repo/src/api/auth/me.ts",
      code: "import { overlays } from '#app/_/lib/overlays'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "modules cannot import app",
      filename: "/repo/src/app/_/modules/products/components/product-card/product-card.tsx",
      code: "import { overlays } from '#app/_/lib/overlays'",
      errors: [{ messageId: "forbiddenLayerImport" }],
    },
    {
      name: "app cannot import from test/",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: "import { helper } from '../../../test/browser/helper'",
      errors: [{ messageId: "forbiddenTestImport" }],
    },
  ],
})
