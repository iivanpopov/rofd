import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { noBarrelFilesRule } from "./no-barrel-files"

const source = createModuleFixture(
  "oauth/google/index.ts",
  "auth/index.ts",
  "auth/_/lib/token.ts",
  "incomplete/lib/index.ts",
)

createRuleTester().run("no-barrel-files", noBarrelFilesRule, {
  valid: [
    {
      name: "Should allow domain module root index.ts",
      filename: "/repo/src/routes/_/modules/products/index.ts",
      code: "export { ProductCard } from './components/product-card'",
    },
    {
      name: "Should not treat private helpers as making a normal module a family",
      filename: source("routes/_/modules/auth/index.ts"),
      code: "export { login } from './lib/login'",
    },
    {
      name: "Should allow transit family entry index.ts",
      filename: source("routes/_/modules/oauth/google/index.ts"),
      code: "export { googleOAuth } from './lib/google'",
    },
    {
      name: "Should allow multi-file component entity index.ts",
      filename: "/repo/src/common/components/button/index.ts",
      code: "export { Button } from './button'",
    },
    {
      name: "Should allow route index.tsx inside a route directory",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "export const Route = {}",
    },
    {
      name: "Should allow API resource root index.ts",
      filename: "/repo/src/api/products/index.ts",
      code: "export const getProducts = () => null",
    },
    {
      name: "Should allow TanStack Router root index.tsx",
      options: ["tanstack"],
      filename: "/repo/src/routes/index.tsx",
      code: "export const Route = {}",
    },
    {
      name: "Should allow route named modules to have an index.tsx",
      filename: "/repo/src/routes/modules/index.tsx",
      code: "export const Route = {}",
      options: ["tanstack"],
    },
  ],
  invalid: [
    {
      name: "Should reject common/index.ts layer barrel",
      filename: "/repo/src/common/index.ts",
      code: "export * from './lib/class-name'",
      errors: [{ messageId: "forbiddenLayerBarrel" }],
    },
    {
      name: "Should reject api/index.ts layer barrel",
      filename: "/repo/src/api/index.ts",
      code: "export * from './client'",
      errors: [{ messageId: "forbiddenLayerBarrel" }],
    },
    {
      name: "Should reject root _/modules/index.ts catalog barrel",
      filename: "/repo/src/routes/_/modules/index.ts",
      code: "export * from './auth'",
      errors: [{ messageId: "forbiddenInternalBarrel" }],
    },
    {
      name: "Should reject branch _/modules/index.ts catalog barrel",
      filename: "/repo/src/routes/shop/_/modules/index.ts",
      code: "export * from './cart'",
      errors: [{ messageId: "forbiddenInternalBarrel" }],
    },
    {
      name: "Should reject nested submodule modules/index.ts catalog barrel",
      filename: "/repo/src/routes/_/modules/cart/modules/index.ts",
      code: "export * from './receipt'",
      errors: [{ messageId: "forbiddenInternalBarrel" }],
    },
    {
      name: "Should reject internal _/index.ts barrel",
      filename: "/repo/src/routes/_/index.ts",
      code: "export * from './lib/query'",
      errors: [{ messageId: "forbiddenInternalBarrel" }],
    },
    {
      name: "Should reject common/components/index.ts slice barrel",
      filename: "/repo/src/common/components/index.ts",
      code: "export { Button } from './button'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
    {
      name: "Should reject module lib/index.ts slice barrel",
      filename: "/repo/src/routes/_/modules/auth/lib/index.ts",
      code: "export * from './session'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
    {
      name: "Should reject route _/components/index.ts slice barrel",
      filename: "/repo/src/routes/(catalog)/_/components/index.ts",
      code: "export { CatalogGrid } from './catalog-grid'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
    {
      name: "Should reject slice barrel even when a module has no root index",
      filename: source("routes/_/modules/incomplete/lib/index.ts"),
      code: "export * from './token'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
    {
      name: "Should reject nested slice barrel inside a transit entry",
      filename: source("routes/_/modules/oauth/google/components/form/hooks/index.ts"),
      code: "export * from './use-form'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
  ],
})
