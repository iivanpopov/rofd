import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { importPathsRule } from "./import-paths"

const source = createModuleFixture("oauth/google/index.ts")

createRuleTester().run("import-paths", importPathsRule, {
  valid: [
    {
      name: "Should allow # aliases for cross-layer imports",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: `
        import { Button } from '#common/components/button'
        import { productsQueryOptions } from '#api/products'
        import { ProductCard } from '#routes/_/modules/products'
        import { overlays } from '#routes/_/lib/overlays'
      `,
    },
    {
      name: "Should allow relative imports inside the same route _/ subtree",
      filename: "/repo/src/routes/(catalog)/_/components/catalog-grid/catalog-grid.tsx",
      code: "import { PRODUCT_SORT_VIEW } from '../../constants/product-sort'",
    },
    {
      name: "Should allow relative imports inside src/api/ to src/api/_/client",
      filename: "/repo/src/api/products/category/$slug.ts",
      code: "import { apiClient } from '../../_/client'",
    },
    {
      name: "Should allow __root.tsx to import its direct ./_/components/shell",
      filename: "/repo/src/routes/__root.tsx",
      code: "import { Shell } from './_/components/shell'",
    },
    {
      name: "Should allow child route to import its direct parent branch ../_/lib/guard",
      filename: "/repo/src/routes/_authorized/profile/index.tsx",
      code: "import { guard } from '../_/lib/guard'",
    },
  ],
  invalid: [
    {
      name: "Should require #common alias for cross-layer import from route",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "import { Button } from '../../common/components/button'",
      errors: [{ messageId: "preferCrossLayerAlias" }],
    },
    {
      name: "Should require #api alias for cross-layer import from module",
      filename: "/repo/src/routes/_/modules/auth/lib/session.ts",
      code: "import { getAuthMe } from '../../../../../api/auth/me'",
      errors: [{ messageId: "preferCrossLayerAlias" }],
    },
    {
      name: "Should require #routes alias for cross-module relative import",
      filename: "/repo/src/routes/_/modules/products/lib/helper.ts",
      code: "import { useCurrentUser } from '../../auth'",
      errors: [{ messageId: "preferCrossModuleAlias" }],
    },
    {
      name: "Should require #routes alias when route imports its own local _/modules/",
      filename: "/repo/src/routes/shop/index.tsx",
      code: "import './_/modules/cart'",
      errors: [{ messageId: "preferCrossModuleAlias" }],
    },
    {
      name: "Should preserve the public transit entry in cross-module alias suggestion",
      filename: source("routes/_/modules/auth/lib/session.ts"),
      code: "import '../../oauth/google'",
      errors: [
        {
          messageId: "preferCrossModuleAlias",
          data: { path: "#routes/_/modules/oauth/google", source: "../../oauth/google" },
        },
      ],
    },
    {
      name: "Should require #routes/_/ alias when route branch imports root routes/_/",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "import { overlays } from '../_/lib/overlays'",
      errors: [{ messageId: "preferAppRootAlias" }],
    },
    {
      name: "Should include /index.ts in SvelteKit cross-module alias suggestion",
      filename: "/repo/src/routes/(protected)/devices/[deviceId=integer]/+page.ts",
      options: ["sveltekit"],
      code: "import '../../_/modules/devices'",
      errors: [
        {
          messageId: "preferCrossModuleAlias",
          data: {
            path: "#routes/(protected)/_/modules/devices/index.ts",
            source: "../../_/modules/devices",
          },
        },
      ],
    },
  ],
})
