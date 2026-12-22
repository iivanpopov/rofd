import { createRuleTester } from '../../lib/rule-tester'

import { schemaNamingRule } from './schema-naming'

const ruleTester = createRuleTester()

ruleTester.run('schema-naming', schemaNamingRule, {
  valid: [
    `
      const loginFormSchema = v.object({
        username: v.string(),
      })
      type LoginForm = v.InferOutput<typeof loginFormSchema>
    `,
    `
      export const catalogSearchSchema = z.object({
        q: z.string().optional(),
      })
      export type CatalogSearch = z.infer<typeof catalogSearchSchema>
    `,
  ],
  invalid: [
    {
      name: 'Scheme typo on variable',
      code: 'const loginScheme = v.object({ username: v.string() })',
      errors: [{ messageId: 'typoScheme' }],
    },
    {
      name: 'Scheme typo on type',
      code: 'type LoginScheme = { username: string }',
      errors: [{ messageId: 'typoScheme' }],
    },
    {
      name: 'schema factory function',
      code: 'const createLoginSchema = () => v.object({ username: v.string() })',
      errors: [{ messageId: 'noSchemaFactory' }],
    },
    {
      name: 'schema created inside a hook',
      code: `
        const useLoginForm = () => {
          const loginFormSchema = v.object({ username: v.string() })
          return loginFormSchema
        }
      `,
      errors: [{ messageId: 'mustBeTopLevel' }],
    },
    {
      name: 'PascalCase schema variable',
      code: 'const LoginFormSchema = v.object({ username: v.string() })',
      errors: [{ messageId: 'camelCaseSchemaName' }],
    },
    {
      name: 'derived type keeping Schema suffix',
      code: `
        const loginFormSchema = v.object({ username: v.string() })
        type LoginFormSchema = v.InferOutput<typeof loginFormSchema>
      `,
      errors: [{ messageId: 'noSchemaSuffixOnType' }],
    },
  ],
})
