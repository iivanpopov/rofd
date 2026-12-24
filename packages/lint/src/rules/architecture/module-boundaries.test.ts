import { createModuleFixture, createSourceFixture } from "../../lib/module-fixture"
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
const kitSource = createSourceFixture(
  "routes/(protected)/_/modules/devices/index.ts",
  "routes/_/modules/oauth/google/index.ts",
)

createRuleTester().run("module-boundaries", moduleBoundariesRule, {
  valid: [
    {
      name: "Should allow route to import module via public index",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "import { ProductCard } from '#routes/_/modules/products'",
    },
    {
      name: "Should allow files inside same module to import internal slices directly",
      filename: "/repo/src/routes/_/modules/auth/hooks/use-auth.ts",
      code: "import { sessionQueryOptions } from '../lib/session'",
    },
    {
      name: "Should allow parent module to import direct child submodule via its index",
      filename: "/repo/src/routes/_/modules/cart/hooks/use-cart.ts",
      code: "import { Receipt } from '../modules/receipt'",
    },
    {
      name: "Should allow child submodule to import parent module internal file",
      filename: "/repo/src/routes/_/modules/cart/modules/receipt/lib/format.ts",
      code: "import { formatMoney } from '../../../lib/money'",
    },
    {
      name: "Should allow route to import transit module entry point",
      filename: source("routes/_auth/login/index.tsx"),
      code: "import { googleOAuth } from '#routes/_/modules/oauth/google'",
    },
    {
      name: "Should allow family with private internals to expose a child entry",
      filename: source("routes/index.tsx"),
      code: "import '#routes/_/modules/providers/google/index'",
    },
    {
      name: "Should allow route to import multi-file component via its public index",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "import { Button } from '#common/components/button'",
    },
    {
      name: "Should allow files inside multi-file component to import nested components via index",
      filename: "/repo/src/routes/_/components/overlays/overlays.tsx",
      code: `
        import { DeleteProductModal } from './components/delete-product-modal'
        import { ProductFormModal } from './components/product-form-modal'
      `,
    },
    {
      name: "Should allow SvelteKit route to import branch-local module via explicit index.ts",
      filename: kitSource("routes/(protected)/devices/[deviceId=integer]/+page.ts"),
      options: ["sveltekit"],
      code: "import '#routes/(protected)/_/modules/devices/index.ts'",
    },
    {
      name: "Should allow SvelteKit route to import transit module entry via explicit index.ts",
      filename: kitSource("routes/(protected)/devices/[deviceId=integer]/+page.ts"),
      options: ["sveltekit"],
      code: "import '#routes/_/modules/oauth/google/index.ts'",
    },
  ],
  invalid: [
    {
      name: "Should reject route deep-importing module internals",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "import { ProductCard } from '#routes/_/modules/products/components/product-card'",
      errors: [{ messageId: "deepModuleImport" }],
    },
    {
      name: "Should reject route deep-importing its own branch-local module internals",
      filename: "/repo/src/routes/shop/index.tsx",
      code: "import './_/modules/cart/lib/items'",
      errors: [{ messageId: "deepModuleImport" }],
    },
    {
      name: "Should reject another module deep-importing module internals",
      filename: "/repo/src/routes/_/modules/products/lib/helper.ts",
      code: "import { getAuthToken } from '#routes/_/modules/auth/lib/session'",
      errors: [{ messageId: "deepModuleImport" }],
    },
    {
      name: "Should reject exposing module slices solely because _/ exists",
      filename: source("routes/index.tsx"),
      code: "import '#routes/_/modules/auth/lib'",
      errors: [{ messageId: "deepModuleImport" }],
    },
    {
      name: "Should reject external caller importing private submodule directly",
      filename: "/repo/src/routes/_authorized/profile/index.tsx",
      code: "import { Receipt } from '#routes/_/modules/cart/modules/receipt'",
      errors: [{ messageId: "directSubmoduleImport" }],
    },
    {
      name: "Should reject parent module deep-importing inside its own submodule",
      filename: "/repo/src/routes/_/modules/cart/hooks/use-cart.ts",
      code: "import { formatReceipt } from '../modules/receipt/lib/format'",
      errors: [{ messageId: "deepSubmoduleImport" }],
    },
    {
      name: "Should reject importing transit family root without a public entry",
      filename: source("routes/index.tsx"),
      code: "import '#routes/_/modules/oauth'",
      errors: [{ messageId: "missingTransitEntry" }],
    },
    {
      name: "Should reject importing unindexed transit entry",
      filename: source("routes/index.tsx"),
      code: "import '#routes/_/modules/oauth/github'",
      errors: [{ messageId: "missingTransitEntry" }],
    },
    {
      name: "Should reject route deep-importing inside a transit module entry",
      filename: source("routes/_auth/login/index.tsx"),
      code: "import { sign } from '#routes/_/modules/oauth/google/lib/sign'",
      errors: [{ messageId: "deepTransitImport" }],
    },
    {
      name: "Should reject sibling providers deep-importing each other",
      filename: source("routes/_/modules/oauth/apple/index.ts"),
      code: "import '../google/lib/token'",
      errors: [{ messageId: "deepTransitImport" }],
    },
    {
      name: "Should reject transit entry deep-importing its own multi-file component",
      filename: source("routes/_/modules/oauth/google/index.ts"),
      code: "import './components/login/login'",
      errors: [{ messageId: "deepSliceEntityImport" }],
    },
    {
      name: "Should reject route deep-importing inside a multi-file common component",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "import { Button } from '#common/components/button/button'",
      errors: [{ messageId: "deepSliceEntityImport" }],
    },
    {
      name: "Should reject parent component deep-importing inside a multi-file child component",
      filename: "/repo/src/routes/_/components/overlays/overlays.tsx",
      code: "import { ProductFormModal } from './components/product-form-modal/product-form-modal'",
      errors: [{ messageId: "deepSliceEntityImport" }],
    },
    {
      name: "Should reject SvelteKit route deep-importing inside a transit module entry",
      filename: kitSource("routes/(protected)/devices/[deviceId=integer]/+page.ts"),
      options: ["sveltekit"],
      code: "import '#routes/_/modules/oauth/google/lib/session'",
      errors: [{ messageId: "deepTransitImport" }],
    },
    {
      name: "Should reject SvelteKit route deep-importing inside a branch-local module",
      filename: kitSource("routes/(protected)/devices/[deviceId=integer]/+page.ts"),
      options: ["sveltekit"],
      code: "import '#routes/(protected)/_/modules/devices/lib/device.svelte'",
      errors: [{ messageId: "deepModuleImport" }],
    },
  ],
})
