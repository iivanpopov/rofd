import { createRuleTester } from "../../lib/rule-tester"
import { constantNamingRule } from "./constant-naming"

const filename = "/repo/src/app/_/constants/site.ts"

createRuleTester().run("constant-naming", constantNamingRule, {
  valid: [
    {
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
      filename,
      code: `
        export const Sort = { PRICE_ASC: "price_asc" } as const
        export const SORT_VIEW = { [Sort.PRICE_ASC]: { title: "Price" } }
      `,
    },
    {
      filename: "/repo/src/app/_/modules/products/lib/product.ts",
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
    { filename: "/repo/src/common/lib/foo.test.ts", code: "const fixture = {value: 1}" },
    { filename: "/repo/gen/api/types.ts", code: "export const value = 1" },
  ],
  invalid: [
    {
      filename,
      code: 'const APP_NAME = "Kanjou"; export { APP_NAME as appName }',
      errors: [
        { messageId: "invalidConstantName", data: { name: "appName", suggested: "APP_NAME" } },
      ],
    },
    {
      filename,
      code: 'export const gitConfig = Object.freeze({ branch: "main" })',
      errors: [{ messageId: "invalidConstantName" }],
    },
    {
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
      filename,
      code: 'export const gitConfig = { user: "iivanpopov", repo: "kanjou", branch: "main" } as const satisfies Config',
      errors: [
        { messageId: "invalidConstantName", data: { name: "gitConfig", suggested: "GIT_CONFIG" } },
      ],
    },
    {
      filename: "/repo/src/app/docs/_/components/grid.tsx",
      code: "const pageSize = 12",
      errors: [{ messageId: "invalidConstantName" }],
    },
    {
      filename,
      code: "const paths = [`/docs`, `${DOCS_ROUTE}/api`], maxAge = 60 * 60, invalid = -1, BAD__NAME = false",
      errors: Array.from({ length: 4 }, () => ({ messageId: "invalidConstantName" })),
    },
  ],
})
