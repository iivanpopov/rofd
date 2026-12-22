import { createRuleTester } from "../../lib/rule-tester"
import { filenameCaseRule } from "./filename-case"

const ruleTester = createRuleTester()

ruleTester.run("filename-case", filenameCaseRule, {
  valid: [
    {
      name: "standard kebab-case component and test files",
      filename: "/repo/src/common/components/user-card/user-card.test.tsx",
      code: "export const x = 1",
    },
    {
      name: "TanStack Router segments in src/app/",
      filename: "/repo/src/app/_authorized/products/$productId/index.tsx",
      code: "export const x = 1",
    },
    {
      name: "route group and __root in src/app/",
      filename: "/repo/src/app/(catalog)/_/constants/product-sort.ts",
      code: "export const x = 1",
    },
    {
      name: "__root.tsx in src/app/",
      filename: "/repo/src/app/__root.tsx",
      code: "export const x = 1",
    },
    {
      name: "splat route $.tsx in src/app/",
      filename: "/repo/src/app/docs/$.tsx",
      code: "export const x = 1",
    },
    {
      name: "escaped-dot static route in src/app/",
      filename: "/repo/src/app/llms-full[.]txt.ts",
      code: "export const x = 1",
    },
    {
      name: "wrapped splat with escaped-dot route in src/app/",
      filename: "/repo/src/app/docs/{$}[.]md.ts",
      code: "export const x = 1",
    },
    {
      name: "wrapped param prefix route in src/app/",
      filename: "/repo/src/app/posts/post-{$postId}.tsx",
      code: "export const x = 1",
    },
    {
      name: "dynamic URL segment in src/api/",
      filename: "/repo/src/api/products/category/$slug.ts",
      code: "export const x = 1",
    },
    {
      name: "ambient d.ts file in kebab-case",
      filename: "/repo/src/common/types/vite-env.d.ts",
      code: "export type X = string",
    },
  ],
  invalid: [
    {
      name: "PascalCase component filename is forbidden",
      filename: "/repo/src/common/components/UserCard/UserCard.tsx",
      code: "export const UserCard = () => null",
      errors: [{ messageId: "invalidSegmentCase" }],
    },
    {
      name: "camelCase hook filename is forbidden",
      filename: "/repo/src/common/hooks/useDebounce.ts",
      code: "export const useDebounce = () => null",
      errors: [{ messageId: "invalidSegmentCase" }],
    },
    {
      name: "snake_case filename is forbidden",
      filename: "/repo/src/common/lib/format_date.ts",
      code: 'export const formatDate = () => ""',
      errors: [{ messageId: "invalidSegmentCase" }],
    },
    {
      name: "unescaped dot in non-extension basename is forbidden",
      filename: "/repo/src/app/_/lib/layout.shared.tsx",
      code: "export const x = 1",
      errors: [{ messageId: "invalidSegmentCase" }],
    },
    {
      name: "router dynamic segment syntax is forbidden inside _/",
      filename: "/repo/src/app/products/$productId/_/components/$Item.tsx",
      code: "export const Item = () => null",
      errors: [{ messageId: "invalidSegmentCase" }],
    },
    {
      name: "escaped-dot route syntax is forbidden inside _/",
      filename: "/repo/src/app/_/lib/{$}[.]md.ts",
      code: "export const x = 1",
      errors: [{ messageId: "invalidSegmentCase" }],
    },
  ],
})
