import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { constantPlacementRule } from "./constant-placement"

const source = createModuleFixture("oauth/google/index.ts")
const filename = "/repo/src/app/_/lib/site.ts"
const code = 'export const APP_NAME = "Kanjou"'

createRuleTester().run("constant-placement", constantPlacementRule, {
  valid: [
    { filename: "/repo/src/app/_/constants/site.ts", code },
    { filename: "/repo/src/app/docs/_/constants/site.ts", code },
    { filename: "/repo/src/app/_/modules/products/constants/product.ts", code },
    { filename: "/repo/src/app/_/modules/products/components/form/constants/limits.ts", code },
    { filename: "/repo/src/app/_/modules/shop/modules/cart/constants/limits.ts", code },
    { filename: "/repo/src/common/constants/http.ts", code },
    {
      filename: source("app/_/modules/oauth/google/constants/client.ts"),
      code,
    },
    {
      filename: "/repo/src/app/_/modules/products/index.ts",
      code: "export { MAX_PRICE } from './constants/product'",
    },
    { filename: "/repo/src/api/products/index.ts", code },
    { filename: "/repo/gen/api/types.ts", code },
    { filename: "/repo/src/app/_/lib/site.test.ts", code },
    { filename, code: 'const APP_NAME = "Kanjou"; export const getTitle = () => APP_NAME' },
    {
      filename,
      code: "export const siteSchema = z.object({}); export const Card = { Root, Body }",
    },
  ],
  invalid: [
    {
      filename,
      code: 'export const APP_NAME = "Kanjou"; export const GIT_CONFIG = { user: "iivanpopov", repo: "kanjou", branch: "main" } as const',
      errors: [{ messageId: "misplacedConstant" }, { messageId: "misplacedConstant" }],
    },
    {
      filename,
      code: 'const docsRoute = "/docs"; export { docsRoute as DOCS_ROUTE }',
      errors: [{ messageId: "misplacedConstant" }],
    },
    {
      filename: "/repo/src/app/constants/index.tsx",
      code,
      errors: [
        { messageId: "misplacedConstant", data: { name: "APP_NAME", slice: "_/constants/" } },
      ],
    },
    {
      filename: "/repo/src/app/_/modules/products/lib/product.ts",
      code: 'export const Sort = { PRICE_ASC: "price_asc" } as const',
      errors: [{ messageId: "misplacedConstant" }],
    },
    {
      filename: "/repo/src/common/components/constants/lib/query.ts",
      code,
      errors: [{ messageId: "misplacedConstant" }],
    },
    {
      filename: "/repo/src/app/_/lib/rewards.ts",
      code: 'export const INITIAL_REWARDS: Reward[] = [{ points: 50, status: "issued" }]',
      errors: [{ messageId: "misplacedConstant" }],
    },
  ],
})
