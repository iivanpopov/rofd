import { createRuleTester } from '../../lib/rule-tester'

import { constEnumStyleRule } from './const-enum-style'

const ruleTester = createRuleTester()

ruleTester.run('const-enum-style', constEnumStyleRule, {
  valid: [
    `
      export const ProductSort = {
        DEFAULT: 'default',
        PRICE_ASC: 'price_asc',
        PRICE_DESC: 'price-desc',
      } as const
    `,
    `
      export const ProductCard = {
        Root: ProductCardRoot,
        Title: ProductCardTitle,
      } as const
    `,
    `
      export const DEFAULT_CONFIG = {
        baseUrl: 'https://example.com',
      } as const
    `,
  ],
  invalid: [
    {
      name: 'camelCase enum keys',
      code: `
        export const ProductSort = {
          priceAsc: 'price_asc',
        } as const
      `,
      errors: [{ messageId: 'invalidEnumKey' }],
    },
    {
      name: 'PascalCase enum values',
      code: `
        export const CourseCategory = {
          GAME_DEV: 'GameDev',
        } as const
      `,
      errors: [{ messageId: 'invalidEnumValue' }],
    },
    {
      name: 'both invalid key and invalid value',
      code: `
        export const DeliveryType = {
          SteamKey: 'SteamKey',
        } as const
      `,
      errors: [{ messageId: 'invalidEnumKey' }, { messageId: 'invalidEnumValue' }],
    },
  ],
})
