import { createRuleTester } from "../../lib/rule-tester"
import { constEnumStyleRule } from "./const-enum-style"

createRuleTester().run("const-enum-style", constEnumStyleRule, {
  valid: [
    {
      name: "Should allow SCREAMING_SNAKE_CASE keys and lowercase values in const enum",
      code: `
        export const ProductSort = {
          DEFAULT: 'default',
          PRICE_ASC: 'price_asc',
          PRICE_DESC: 'price-desc',
        } as const
      `,
    },
    {
      name: "Should ignore compound component namespaces",
      code: `
        export const ProductCard = {
          Root: ProductCardRoot,
          Title: ProductCardTitle,
        } as const
      `,
    },
    {
      name: "Should ignore SCREAMING_SNAKE_CASE config objects",
      code: `
        export const DEFAULT_CONFIG = {
          baseUrl: 'https://example.com',
        } as const
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject camelCase const enum keys",
      code: `
        export const ProductSort = {
          priceAsc: 'price_asc',
        } as const
      `,
      errors: [{ messageId: "invalidEnumKey" }],
    },
    {
      name: "Should reject PascalCase const enum values",
      code: `
        export const CourseCategory = {
          GAME_DEV: 'GameDev',
        } as const
      `,
      errors: [{ messageId: "invalidEnumValue" }],
    },
    {
      name: "Should reject both invalid key and invalid value",
      code: `
        export const DeliveryType = {
          SteamKey: 'SteamKey',
        } as const
      `,
      errors: [{ messageId: "invalidEnumKey" }, { messageId: "invalidEnumValue" }],
    },
  ],
})
