import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { noSelfImportRule } from "./no-self-import"

const source = createModuleFixture(
  "products/index.ts",
  "products/modules/pricing/index.ts",
  "oauth/google/index.ts",
  "oauth/apple/index.ts",
)

const ruleTester = createRuleTester()

ruleTester.run("no-self-import", noSelfImportRule, {
  valid: [
    {
      name: "module internal file imports concrete sibling directly",
      filename: source("app/_/modules/products/components/product-card.tsx"),
      code: 'import { formatPrice } from "../lib/price"',
    },
    {
      name: "route imports module public index",
      filename: source("app/catalog/index.tsx"),
      code: 'import { ProductCard } from "#app/_/modules/products"',
    },
    {
      name: "module index re-exports its own internals",
      filename: source("app/_/modules/products/index.ts"),
      code: 'export { ProductCard } from "./components/product-card"',
    },
    {
      name: "multi-file component internal file imports sibling helper",
      filename: source("common/components/select/components/trigger.tsx"),
      code: 'import { useSelect } from "../hooks/use-select"',
    },
  ],
  invalid: [
    {
      name: "module internal file imports own public index via alias",
      filename: source("app/_/modules/products/components/product-card.tsx"),
      code: 'import type { Product } from "#app/_/modules/products"',
      errors: [{ messageId: "selfImport" }],
    },
    {
      name: "module internal file imports own public index via relative path",
      filename: source("app/_/modules/products/lib/price.ts"),
      code: 'import { ProductCard } from ".."',
      errors: [{ messageId: "selfImport" }],
    },
    {
      name: "submodule internal file imports parent module public index",
      filename: source("app/_/modules/products/modules/pricing/lib/calc.ts"),
      code: 'import { ProductCard } from "#app/_/modules/products"',
      errors: [{ messageId: "selfImport" }],
    },
    {
      name: "multi-file slice entity imports its own index.ts",
      filename: source("common/components/select/select.tsx"),
      code: 'import type { SelectProps } from "./index"',
      errors: [{ messageId: "selfImport" }],
    },
    {
      name: "nested slice inside multi-file entity imports entity public index via alias",
      filename: source("common/components/select/hooks/use-select.ts"),
      code: 'import type { SelectProps } from "#common/components/select"',
      errors: [{ messageId: "selfImport" }],
    },
  ],
})
