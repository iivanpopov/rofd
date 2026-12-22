import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { moduleBoundariesRule } from "./module-boundaries"

const source = createModuleFixture(
  "oauth/google/index.ts",
  "auth/index.ts",
  "auth/_/lib/token.ts",
  "providers/_/lib/token.ts",
  "providers/google/index.ts",
  "oauth/github/lib/token.ts",
  "oauth/apple/index.ts",
)
const ruleTester = createRuleTester()

ruleTester.run("module-boundaries", moduleBoundariesRule, {
  valid: [
    {
      name: "a family with private internals exposes a child entry",
      filename: source("app/index.tsx"),
      code: "import '#app/_/modules/providers/google/index'",
    },
    {
      name: "app imports module via public index",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: "import { ProductCard } from '#app/_/modules/products'",
    },
    {
      name: "files inside same module import internal slices freely",
      filename: "/repo/src/app/_/modules/auth/hooks/use-auth.ts",
      code: "import { sessionQueryOptions } from '../lib/session'",
    },
    {
      name: "parent module imports direct child submodule via its index",
      filename: "/repo/src/app/_/modules/cart/hooks/use-cart.ts",
      code: "import { Receipt } from '../modules/receipt'",
    },
    {
      name: "child submodule imports parent module internal file",
      filename: "/repo/src/app/_/modules/cart/modules/receipt/lib/format.ts",
      code: "import { formatMoney } from '../../../lib/money'",
    },
    {
      name: "app imports transit module entry point",
      filename: source("app/_auth/login/index.tsx"),
      code: "import { googleOAuth } from '#app/_/modules/oauth/google'",
    },
    {
      name: "app imports multi-file component via its public index",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: "import { Button } from '#common/components/button'",
    },
    {
      name: "files inside multi-file component import own siblings and nested components via index",
      filename: "/repo/src/app/_/components/overlays/overlays.tsx",
      code: `
        import { DeleteProductModal } from './components/delete-product-modal'
        import { ProductFormModal } from './components/product-form-modal'
      `,
    },
  ],
  invalid: [
    {
      filename: "/repo/src/app/shop/_/modules/cart/index.ts",
      code: "import '#app/_/modules/cart/lib/items'",
      errors: [{ messageId: "deepModuleImport" }],
    },
    {
      filename: "/repo/src/app/shop/index.tsx",
      code: "import './_/modules/cart/lib/items'",
      errors: [{ messageId: "deepModuleImport" }],
    },
    {
      name: "the presence of _/ alone does not expose module slices",
      filename: source("app/index.tsx"),
      code: "import '#app/_/modules/auth/lib'",
      errors: [{ messageId: "deepModuleImport" }],
    },
    {
      name: "only indexed entries are public",
      filename: source("app/index.tsx"),
      code: "import '#app/_/modules/oauth/github'",
      errors: [{ messageId: "missingTransitEntry" }],
    },
    {
      name: "sibling providers cannot deep-import each other",
      filename: source("app/_/modules/oauth/apple/index.ts"),
      code: "import '../google/lib/token'",
      errors: [{ messageId: "deepTransitImport" }],
    },
    {
      name: "transit family root has no public entry",
      filename: source("app/index.tsx"),
      code: "import '#app/_/modules/oauth'",
      errors: [{ messageId: "missingTransitEntry" }],
    },
    {
      name: "transit entries respect component boundaries internally",
      filename: source("app/_/modules/oauth/google/index.ts"),
      code: "import './components/login/login'",
      errors: [{ messageId: "deepSliceEntityImport" }],
    },
    {
      name: "app cannot deep-import module internals",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: "import { ProductCard } from '#app/_/modules/products/components/product-card'",
      errors: [{ messageId: "deepModuleImport" }],
    },
    {
      name: "other module cannot deep-import module internals",
      filename: "/repo/src/app/_/modules/products/lib/helper.ts",
      code: "import { getAuthToken } from '#app/_/modules/auth/lib/session'",
      errors: [{ messageId: "deepModuleImport" }],
    },
    {
      name: "external caller cannot import private submodule directly",
      filename: "/repo/src/app/_authorized/profile/index.tsx",
      code: "import { Receipt } from '#app/_/modules/cart/modules/receipt'",
      errors: [{ messageId: "directSubmoduleImport" }],
    },
    {
      name: "parent module cannot deep-import inside its own submodule",
      filename: "/repo/src/app/_/modules/cart/hooks/use-cart.ts",
      code: "import { formatReceipt } from '../modules/receipt/lib/format'",
      errors: [{ messageId: "deepSubmoduleImport" }],
    },
    {
      name: "app cannot deep-import inside a transit module entry",
      filename: source("app/_auth/login/index.tsx"),
      code: "import { sign } from '#app/_/modules/oauth/google/lib/sign'",
      errors: [{ messageId: "deepTransitImport" }],
    },
    {
      name: "app cannot deep-import inside a multi-file common component",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: "import { Button } from '#common/components/button/button'",
      errors: [{ messageId: "deepSliceEntityImport" }],
    },
    {
      name: "parent component cannot deep-import inside a multi-file child component",
      filename: "/repo/src/app/_/components/overlays/overlays.tsx",
      code: "import { ProductFormModal } from './components/product-form-modal/product-form-modal'",
      errors: [{ messageId: "deepSliceEntityImport" }],
    },
  ],
})
