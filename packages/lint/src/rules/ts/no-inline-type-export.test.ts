import { createRuleTester } from '../../lib/rule-tester'

import { noInlineTypeExportRule } from './no-inline-type-export'

const ruleTester = createRuleTester()

ruleTester.run('no-inline-type-export', noInlineTypeExportRule, {
  valid: [
    "export { ProductCard } from './product-card'",
    "export type { ProductCardRootProps } from './product-card'",
    `
      export { Button } from './button'
      export type { ButtonProps } from './button'
    `,
    'const x = 1; export { x }',
  ],
  invalid: [
    {
      name: 'mixed value and inline type re-export',
      code: "export { ProductCard, type ProductCardRootProps } from './product-card'",
      output:
        "export { ProductCard } from './product-card'\nexport type { ProductCardRootProps } from './product-card'",
      errors: [{ messageId: 'noInlineTypeExport' }],
    },
    {
      name: 'only inline type specifiers',
      code: "export { type ButtonProps, type ButtonVariant as Variant } from './button';",
      output: "export type { ButtonProps, ButtonVariant as Variant } from './button';",
      errors: [{ messageId: 'noInlineTypeExport' }],
    },
    {
      name: 'local mixed export without source',
      code: 'const a = 1; type B = string; export { a, type B }',
      output: 'const a = 1; type B = string; export { a }\nexport type { B }',
      errors: [{ messageId: 'noInlineTypeExport' }],
    },
  ],
})
