import { createRuleTester } from '../../lib/rule-tester'

import { noTsEnumRule } from './no-ts-enum'

const ruleTester = createRuleTester()

ruleTester.run('no-ts-enum', noTsEnumRule, {
  valid: [
    `
      export const ProductSort = {
        DEFAULT: 'default',
        PRICE_ASC: 'price_asc',
      } as const
      export type ProductSort = (typeof ProductSort)[keyof typeof ProductSort]
    `,
  ],
  invalid: [
    {
      name: 'standard TS enum',
      code: 'enum Status { ACTIVE = "active" }',
      errors: [{ messageId: 'noTsEnum' }],
    },
    {
      name: 'const TS enum',
      code: 'export const enum Role { ADMIN = "admin" }',
      errors: [{ messageId: 'noTsEnum' }],
    },
  ],
})
