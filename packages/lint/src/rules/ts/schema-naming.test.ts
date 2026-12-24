import { createRuleTester } from "../../lib/rule-tester"
import { schemaNamingRule } from "./schema-naming"

createRuleTester().run("schema-naming", schemaNamingRule, {
  valid: [
    {
      name: "Should allow top-level valibot schema and matching inferred type without Schema suffix",
      code: `
        const loginFormSchema = v.object({
          username: v.string(),
        })
        type LoginForm = v.InferOutput<typeof loginFormSchema>
      `,
    },
    {
      name: "Should allow top-level zod schema and matching inferred type without Schema suffix",
      code: `
        export const catalogSearchSchema = z.object({
          q: z.string().optional(),
        })
        export type CatalogSearch = z.infer<typeof catalogSearchSchema>
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject Scheme typo on variable",
      code: "const loginScheme = v.object({ username: v.string() })",
      errors: [{ messageId: "typoScheme" }],
    },
    {
      name: "Should reject Scheme typo on type",
      code: "type LoginScheme = { username: string }",
      errors: [{ messageId: "typoScheme" }],
    },
    {
      name: "Should reject schema factory function",
      code: "const createLoginSchema = () => v.object({ username: v.string() })",
      errors: [{ messageId: "noSchemaFactory" }],
    },
    {
      name: "Should reject schema created inside a hook",
      code: `
        const useLoginForm = () => {
          const loginFormSchema = v.object({ username: v.string() })
          return loginFormSchema
        }
      `,
      errors: [{ messageId: "mustBeTopLevel" }],
    },
    {
      name: "Should reject PascalCase schema variable",
      code: "const LoginFormSchema = v.object({ username: v.string() })",
      errors: [{ messageId: "camelCaseSchemaName" }],
    },
    {
      name: "Should reject derived type keeping Schema suffix",
      code: `
        const loginFormSchema = v.object({ username: v.string() })
        type LoginFormSchema = v.InferOutput<typeof loginFormSchema>
      `,
      errors: [{ messageId: "noSchemaSuffixOnType" }],
    },
  ],
})
