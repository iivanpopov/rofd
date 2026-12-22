import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { noBarrelFilesRule } from "./no-barrel-files"

const source = createModuleFixture(
  "oauth/google/index.ts",
  "auth/index.ts",
  "auth/_/lib/token.ts",
  "incomplete/lib/index.ts",
)
const ruleTester = createRuleTester()

ruleTester.run("no-barrel-files", noBarrelFilesRule, {
  valid: [
    {
      name: "private helpers do not turn a normal module into a family",
      filename: source("app/_/modules/auth/index.ts"),
      code: "export { login } from './lib/login'",
    },
    {
      name: "domain module root index.ts is allowed",
      filename: "/repo/src/app/_/modules/products/index.ts",
      code: "export { ProductCard } from './components/product-card'",
    },
    {
      name: "transit family entry index.ts is allowed",
      filename: source("app/_/modules/oauth/google/index.ts"),
      code: "export { googleOAuth } from './lib/google'",
    },
    {
      name: "multi-file component entity index.ts is allowed",
      filename: "/repo/src/common/components/button/index.ts",
      code: "export { Button } from './button'",
    },
    {
      name: "TanStack Router route index.tsx is allowed",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: "export const Route = {}",
    },
    {
      name: "TanStack Router root index.tsx is allowed",
      filename: "/repo/src/app/index.tsx",
      code: "export const Route = {}",
    },
    {
      name: "API resource root URL index.ts is allowed",
      filename: "/repo/src/api/products/index.ts",
      code: "export const getProducts = () => null",
    },
  ],
  invalid: [
    {
      name: "nested slice barrels in a transit entry are forbidden",
      filename: source("app/_/modules/oauth/google/components/form/hooks/index.ts"),
      code: "export * from './use-form'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
    {
      name: "common/index.ts layer barrel is forbidden",
      filename: "/repo/src/common/index.ts",
      code: "export * from './lib/class-name'",
      errors: [{ messageId: "forbiddenLayerBarrel" }],
    },
    {
      name: "api/index.ts layer barrel is forbidden",
      filename: "/repo/src/api/index.ts",
      code: "export * from './client'",
      errors: [{ messageId: "forbiddenLayerBarrel" }],
    },
    {
      name: "modules/index.ts layer barrel is forbidden",
      filename: "/repo/src/app/_/modules/index.ts",
      code: "export * from './auth'",
      errors: [{ messageId: "forbiddenLayerBarrel" }],
    },
    {
      name: "internal _/index.ts barrel is forbidden",
      filename: "/repo/src/app/_/index.ts",
      code: "export * from './lib/query'",
      errors: [{ messageId: "forbiddenInternalBarrel" }],
    },
    {
      name: "slice names are reserved even when a module has no root index",
      filename: source("app/_/modules/incomplete/lib/index.ts"),
      code: "export * from './token'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
    {
      name: "common/components/index.ts slice barrel is forbidden",
      filename: "/repo/src/common/components/index.ts",
      code: "export { Button } from './button'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
    {
      name: "module lib/index.ts slice barrel is forbidden",
      filename: "/repo/src/app/_/modules/auth/lib/index.ts",
      code: "export * from './session'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
    {
      name: "route _/components/index.ts slice barrel is forbidden",
      filename: "/repo/src/app/(catalog)/_/components/index.ts",
      code: "export { CatalogGrid } from './catalog-grid'",
      errors: [{ messageId: "forbiddenSliceBarrel" }],
    },
  ],
})
