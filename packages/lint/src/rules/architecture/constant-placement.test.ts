import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { constantPlacementRule } from "./constant-placement"

const source = createModuleFixture("oauth/google/index.ts")
const filename = "/repo/src/routes/_/lib/site.ts"
const code = 'export const APP_NAME = "Kanjou"'

createRuleTester().run("constant-placement", constantPlacementRule, {
  valid: [
    {
      name: "Should allow exported constants in root routes/_/constants/",
      filename: "/repo/src/routes/_/constants/site.ts",
      code,
    },
    {
      name: "Should allow exported constants in module constants/",
      filename: "/repo/src/routes/_/modules/products/constants/product.ts",
      code,
    },
    {
      name: "Should allow exported constants in nested component entity constants/",
      filename: "/repo/src/routes/_/modules/products/components/form/constants/limits.ts",
      code,
    },
    {
      name: "Should allow exported constants in submodule constants/",
      filename: "/repo/src/routes/_/modules/shop/modules/cart/constants/limits.ts",
      code,
    },
    {
      name: "Should allow exported constants in common/constants/",
      filename: "/repo/src/common/constants/http.ts",
      code,
    },
    {
      name: "Should allow exported constants in transit module entry constants/",
      filename: source("routes/_/modules/oauth/google/constants/client.ts"),
      code,
    },
    {
      name: "Should allow module index re-exports from constants/",
      filename: "/repo/src/routes/_/modules/products/index.ts",
      code: "export { MAX_PRICE } from './constants/product'",
    },
    {
      name: "Should ignore constants in src/api/",
      filename: "/repo/src/api/products/index.ts",
      code,
    },
    {
      name: "Should ignore constants in gen/",
      filename: "/repo/gen/api/types.ts",
      code,
    },
    {
      name: "Should ignore constants in test files",
      filename: "/repo/src/routes/_/lib/site.test.ts",
      code,
    },
    {
      name: "Should ignore unexported module-level constants",
      filename,
      code: 'const APP_NAME = "Kanjou"; export const getTitle = () => APP_NAME',
    },
    {
      name: "Should ignore non-static runtime values and compound namespaces",
      filename,
      code: "export const siteSchema = z.object({}); export const Card = { Root, Body }",
    },
    {
      name: "Should allow SvelteKit route options in +layout.ts",
      filename: "/repo/src/routes/+layout.ts",
      options: ["sveltekit"],
      code: "export const ssr = false, csr = true, prerender = false",
    },
    {
      name: "Should allow SvelteKit route option re-exported via alias in +layout.ts",
      filename: "/repo/src/routes/+layout.ts",
      options: ["sveltekit"],
      code: "const SSR = false; export { SSR as ssr }",
    },
    {
      name: "Should allow SvelteKit actions export in +page.server.ts",
      filename: "/repo/src/routes/+page.server.ts",
      options: ["sveltekit"],
      code: "export const actions = { save: SAVE }",
    },
    {
      name: "Should allow SvelteKit config option in +server.ts",
      filename: "/repo/src/routes/feed.xml/+server.ts",
      options: ["sveltekit"],
      code: "export const config = { runtime: 'edge' }",
    },
  ],
  invalid: [
    {
      name: "Should reject exported static constants in lib/",
      filename,
      code: 'export const APP_NAME = "Kanjou"; export const GIT_CONFIG = { user: "iivanpopov", repo: "kanjou", branch: "main" } as const',
      errors: [{ messageId: "misplacedConstant" }, { messageId: "misplacedConstant" }],
    },
    {
      name: "Should reject local constant re-exported outside constants/",
      filename,
      code: 'const docsRoute = "/docs"; export { docsRoute as DOCS_ROUTE }',
      errors: [{ messageId: "misplacedConstant" }],
    },
    {
      name: "Should reject exported constant in a route file and suggest _/constants/",
      filename: "/repo/src/routes/constants/index.tsx",
      code,
      errors: [
        { messageId: "misplacedConstant", data: { name: "APP_NAME", slice: "_/constants/" } },
      ],
    },
    {
      name: "Should reject exported const enum in module lib/",
      filename: "/repo/src/routes/_/modules/products/lib/product.ts",
      code: 'export const Sort = { PRICE_ASC: "price_asc" } as const',
      errors: [{ messageId: "misplacedConstant" }],
    },
    {
      name: "Should reject exported constant inside lib/ of a component named constants",
      filename: "/repo/src/common/components/constants/lib/query.ts",
      code,
      errors: [{ messageId: "misplacedConstant" }],
    },
    {
      name: "Should reject exported typed static array in lib/",
      filename: "/repo/src/routes/_/lib/rewards.ts",
      code: 'export const INITIAL_REWARDS: Reward[] = [{ points: 50, status: "issued" }]',
      errors: [{ messageId: "misplacedConstant" }],
    },
    {
      name: "Should reject non-option constant alongside SvelteKit option in +layout.ts",
      filename: "/repo/src/routes/+layout.ts",
      options: ["sveltekit"],
      code: "export const ssr = false, PAGE_SIZE = 10",
      errors: [{ messageId: "misplacedConstant" }],
    },
    {
      name: "Should reject SvelteKit option re-exported under non-option alias in +layout.ts",
      filename: "/repo/src/routes/+layout.ts",
      options: ["sveltekit"],
      code: "export const ssr = false; export { ssr as EXTRA }",
      errors: [{ messageId: "misplacedConstant" }],
    },
    {
      name: "Should reject ssr option in +server.ts endpoint",
      filename: "/repo/src/routes/feed.xml/+server.ts",
      options: ["sveltekit"],
      code: "export const ssr = false",
      errors: [{ messageId: "misplacedConstant" }],
    },
  ],
})
