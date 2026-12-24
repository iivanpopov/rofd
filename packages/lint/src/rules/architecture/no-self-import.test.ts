import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { noSelfImportRule } from "./no-self-import"

const source = createModuleFixture(
  "products/index.ts",
  "products/modules/pricing/index.ts",
  "oauth/google/index.ts",
  "oauth/apple/index.ts",
)

createRuleTester().run("no-self-import", noSelfImportRule, {
  valid: [
    {
      name: "Should allow module internal file to import sibling directly",
      filename: source("routes/_/modules/products/components/product-card.tsx"),
      code: 'import { formatPrice } from "../lib/price"',
    },
    {
      name: "Should allow route to import module public index",
      filename: source("routes/catalog/index.tsx"),
      code: 'import { ProductCard } from "#routes/_/modules/products"',
    },
    {
      name: "Should allow module index to re-export its own internals",
      filename: source("routes/_/modules/products/index.ts"),
      code: 'export { ProductCard } from "./components/product-card"',
    },
    {
      name: "Should allow multi-file component internal file to import sibling helper",
      filename: source("common/components/select/components/trigger.tsx"),
      code: 'import { useSelect } from "../hooks/use-select"',
    },
  ],
  invalid: [
    {
      name: "Should reject module internal file importing own public index via alias",
      filename: source("routes/_/modules/products/components/product-card.tsx"),
      code: 'import type { Product } from "#routes/_/modules/products"',
      errors: [{ messageId: "selfImport" }],
    },
    {
      name: "Should reject module internal file importing own public index via relative path",
      filename: source("routes/_/modules/products/lib/price.ts"),
      code: 'import { ProductCard } from ".."',
      errors: [{ messageId: "selfImport" }],
    },
    {
      name: "Should reject submodule internal file importing parent module public index",
      filename: source("routes/_/modules/products/modules/pricing/lib/calc.ts"),
      code: 'import { ProductCard } from "#routes/_/modules/products"',
      errors: [{ messageId: "selfImport" }],
    },
    {
      name: "Should reject multi-file slice entity importing its own index.ts",
      filename: source("common/components/select/select.tsx"),
      code: 'import type { SelectProps } from "./index"',
      errors: [{ messageId: "selfImport" }],
    },
    {
      name: "Should reject nested slice inside multi-file entity importing entity public index via alias",
      filename: source("common/components/select/hooks/use-select.ts"),
      code: 'import type { SelectProps } from "#common/components/select"',
      errors: [{ messageId: "selfImport" }],
    },
  ],
})
