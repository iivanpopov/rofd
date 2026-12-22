import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { importPathsRule } from "./import-paths"

const source = createModuleFixture("oauth/google/index.ts")
const ruleTester = createRuleTester()

ruleTester.run("import-paths", importPathsRule, {
  valid: [
    {
      name: "cross-layer imports use # aliases",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: `
        import { Button } from '#common/components/button'
        import { productsQueryOptions } from '#api/products'
        import { ProductCard } from '#app/_/modules/products'
        import { overlays } from '#app/_/lib/overlays'
      `,
    },
    {
      name: "relative import inside same route _/ is allowed even with 2 hops",
      filename: "/repo/src/app/(catalog)/_/components/catalog-grid/catalog-grid.tsx",
      code: "import { PRODUCT_SORT_VIEW } from '../../constants/product-sort'",
    },
    {
      name: "relative import inside src/api/ to src/api/_/client is allowed",
      filename: "/repo/src/api/products/category/$slug.ts",
      code: "import { apiClient } from '../../_/client'",
    },
    {
      name: "root __root.tsx imports its direct ./_/components/shell",
      filename: "/repo/src/app/__root.tsx",
      code: "import { Shell } from './_/components/shell'",
    },
    {
      name: "child route imports direct parent branch ../_/lib/guard",
      filename: "/repo/src/app/_authorized/profile/index.tsx",
      code: "import { guard } from '../_/lib/guard'",
    },
  ],
  invalid: [
    {
      filename: "/repo/src/app/shop/index.tsx",
      code: "import './_/modules/cart'",
      errors: [{ messageId: "preferCrossModuleAlias" }],
    },
    {
      name: "cross-module suggestion preserves the public transit entry",
      filename: source("app/_/modules/auth/lib/session.ts"),
      code: "import '../../oauth/google'",
      errors: [
        {
          messageId: "preferCrossModuleAlias",
          data: { module: "_/modules/oauth/google", source: "../../oauth/google" },
        },
      ],
    },
    {
      name: "cross-layer relative import from app to common",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: "import { Button } from '../../common/components/button'",
      errors: [{ messageId: "preferCrossLayerAlias" }],
    },
    {
      name: "cross-layer relative import from modules to api",
      filename: "/repo/src/app/_/modules/auth/lib/session.ts",
      code: "import { getAuthMe } from '../../../../../api/auth/me'",
      errors: [{ messageId: "preferCrossLayerAlias" }],
    },
    {
      name: "cross-module relative import inside src/app/_/modules/",
      filename: "/repo/src/app/_/modules/products/lib/helper.ts",
      code: "import { useCurrentUser } from '../../auth'",
      errors: [{ messageId: "preferCrossModuleAlias" }],
    },
    {
      name: "route branch uses relative path to reach root app/_/",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: "import { overlays } from '../_/lib/overlays'",
      errors: [{ messageId: "preferAppRootAlias" }],
    },
  ],
})
