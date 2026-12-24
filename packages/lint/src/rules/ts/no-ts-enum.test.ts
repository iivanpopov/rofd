import { createRuleTester } from "../../lib/rule-tester"
import { noTsEnumRule } from "./no-ts-enum"

createRuleTester().run("no-ts-enum", noTsEnumRule, {
  valid: [
    {
      name: "Should allow as const object with derived union type",
      code: `
        export const ProductSort = {
          DEFAULT: 'default',
          PRICE_ASC: 'price_asc',
        } as const
        export type ProductSort = (typeof ProductSort)[keyof typeof ProductSort]
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject standard TS enum",
      code: 'enum Status { ACTIVE = "active" }',
      errors: [{ messageId: "noTsEnum" }],
    },
    {
      name: "Should reject const TS enum",
      code: 'export const enum Role { ADMIN = "admin" }',
      errors: [{ messageId: "noTsEnum" }],
    },
  ],
})
