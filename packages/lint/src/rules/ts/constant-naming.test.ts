import { createRuleTester } from "../../lib/rule-tester"
import { constantNamingRule } from "./constant-naming"

const filename = "/repo/src/routes/_/constants/site.ts"

createRuleTester().run("constant-naming", constantNamingRule, {
  valid: [
    {
      name: "Should allow SCREAMING_SNAKE_CASE static constants",
      filename,
      code: `
        export const APP_NAME = "Kanjou"
        export const DOCS_ROUTE = "/docs"
        export const DOCS_IMAGE_ROUTE = "/og/docs"
        export const SEARCH_ROUTE = "/search.json"
        export const GIT_CONFIG = { user: "iivanpopov", repo: "kanjou", branch: "main" } as const
      `,
    },
    {
      name: "Should allow PascalCase const enum and SCREAMING_SNAKE_CASE view map",
      filename,
      code: `
        export const Sort = { PRICE_ASC: "price_asc" } as const
        export const SORT_VIEW = { [Sort.PRICE_ASC]: { title: "Price" } }
      `,
    },
    {
      name: "Should ignore non-static runtime values, namespaces, destructuring, and let bindings",
      filename: "/repo/src/routes/_/modules/products/lib/product.ts",
      code: `
        const productSchema = v.object({})
        export const formatPrice = createFormatter("USD")
        export const getPrice = () => { const price = 10; return price }
        export const ProductCard = { Root: ProductCardRoot, Title: ProductCardTitle }
        export const overlays = { open: openOverlay, close() {} }
        const { product } = data
        let count = 1
      `,
    },
    {
      name: "Should skip test files",
      filename: "/repo/src/common/lib/foo.test.ts",
      code: "const fixture = {value: 1}",
    },
    {
      name: "Should skip generated files in gen/",
      filename: "/repo/gen/api/types.ts",
      code: "export const value = 1",
    },
    {
      name: "Should skip top-level constant naming in Svelte layout component",
      filename: "/repo/src/routes/(protected)/+layout@.svelte",
      options: ["sveltekit"],
      code: "const navItems = ['devices']",
    },
    {
      name: "Should skip SvelteKit rune module test file (.svelte.test.ts)",
      filename: "/repo/src/routes/_/lib/device.svelte.test.ts",
      options: ["sveltekit"],
      code: "const items = []",
    },
    {
      name: "Should skip SvelteKit rune test file (.test.svelte.ts)",
      filename: "/repo/src/routes/_/lib/device.test.svelte.ts",
      options: ["sveltekit"],
      code: "const items = []",
    },
    {
      name: "Should ignore SvelteKit rune state class in .svelte.ts",
      filename: "/repo/src/routes/(protected)/_/modules/devices/lib/device.svelte.ts",
      options: ["sveltekit"],
      code: 'export class DeviceDraft { name = $state("") }',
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
      name: "Should allow SvelteKit config export in +server.ts",
      filename: "/repo/src/routes/feed.xml/+server.ts",
      options: ["sveltekit"],
      code: "export const config = { runtime: 'edge' }",
    },
  ],
  invalid: [
    {
      name: "Should reject camelCase alias re-export of a SCREAMING_SNAKE_CASE constant",
      filename,
      code: 'const APP_NAME = "Kanjou"; export { APP_NAME as appName }',
      errors: [
        { messageId: "invalidConstantName", data: { name: "appName", suggested: "APP_NAME" } },
      ],
    },
    {
      name: "Should reject camelCase Object.freeze constant",
      filename,
      code: 'export const gitConfig = Object.freeze({ branch: "main" })',
      errors: [{ messageId: "invalidConstantName" }],
    },
    {
      name: "Should reject camelCase primitive constants and suggest SCREAMING_SNAKE_CASE",
      filename,
      code: 'export const appName = "Kanjou", docsRoute = "/docs", docsImageRoute = "/og/docs", searchRoute = "/search.json"',
      errors: [
        { messageId: "invalidConstantName", data: { name: "appName", suggested: "APP_NAME" } },
        { messageId: "invalidConstantName", data: { name: "docsRoute", suggested: "DOCS_ROUTE" } },
        {
          messageId: "invalidConstantName",
          data: { name: "docsImageRoute", suggested: "DOCS_IMAGE_ROUTE" },
        },
        {
          messageId: "invalidConstantName",
          data: { name: "searchRoute", suggested: "SEARCH_ROUTE" },
        },
      ],
    },
    {
      name: "Should reject camelCase object constant with as const satisfies",
      filename,
      code: 'export const gitConfig = { user: "iivanpopov", repo: "kanjou", branch: "main" } as const satisfies Config',
      errors: [
        { messageId: "invalidConstantName", data: { name: "gitConfig", suggested: "GIT_CONFIG" } },
      ],
    },
    {
      name: "Should reject unexported camelCase constant in component file",
      filename: "/repo/src/routes/docs/_/components/grid.tsx",
      code: "const pageSize = 12",
      errors: [{ messageId: "invalidConstantName" }],
    },
    {
      name: "Should reject static template arrays, binary/unary expressions, and double underscores",
      filename,
      // oxlint-disable-next-line no-template-curly-in-string
      code: "const paths = [`/docs`, `${DOCS_ROUTE}/api`], maxAge = 60 * 60, invalid = -1, BAD__NAME = false",
      errors: Array.from({ length: 4 }, () => ({ messageId: "invalidConstantName" })),
    },
    {
      name: "Should reject local lowercase ssr re-exported under another name in +layout.ts",
      filename: "/repo/src/routes/+layout.ts",
      options: ["sveltekit"],
      code: "const ssr = false; export { ssr as EXTRA }",
      errors: [{ messageId: "invalidConstantName" }],
    },
    {
      name: "Should reject unexported lowercase ssr in +layout.ts",
      filename: "/repo/src/routes/+layout.ts",
      options: ["sveltekit"],
      code: "const ssr = false",
      errors: [{ messageId: "invalidConstantName" }],
    },
    {
      name: "Should reject actions export in +layout.ts",
      filename: "/repo/src/routes/+layout.ts",
      options: ["sveltekit"],
      code: "export const actions = {}",
      errors: [{ messageId: "invalidConstantName" }],
    },
    {
      name: "Should reject ssr export in +server.ts endpoint",
      filename: "/repo/src/routes/feed.xml/+server.ts",
      options: ["sveltekit"],
      code: "export const ssr = false",
      errors: [{ messageId: "invalidConstantName" }],
    },
    {
      name: "Should reject lowercase config export outside SvelteKit route modules",
      filename: "/repo/src/routes/(protected)/_/modules/devices/lib/device.svelte.ts",
      options: ["sveltekit"],
      code: "export const config = {}",
      errors: [{ messageId: "invalidConstantName" }],
    },
  ],
})
