import { defineRule } from "vite-plus/lint/plugins"

import { classifyReactExport } from "./react-exports"
import { createRuleTester } from "./rule-tester"
import { getExportedDeclarations } from "./slice-exports"

const EXPECTED_KINDS = [
  "PAGE_SIZE:constant",
  "OrderStatus:constant",
  "STATUS_VIEW:constant",
  "useCounter:hook",
  "Button:component",
  "Select:component",
  "formatPrice:runtime",
  "queryClient:runtime",
  "UserSchema:runtime",
  "AuthContext:runtime",
]

const assertKindsRule = defineRule({
  meta: {
    type: "problem",
    messages: {
      mismatch: "Expected {{expected}}, got {{actual}}.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const actual = getExportedDeclarations(node, classifyReactExport).map(
          (entry) => `${entry.name}:${entry.kind}`,
        )
        if (JSON.stringify(actual) !== JSON.stringify(EXPECTED_KINDS)) {
          context.report({
            node,
            messageId: "mismatch",
            data: { expected: EXPECTED_KINDS.join(", "), actual: actual.join(", ") },
          })
        }
      },
    }
  },
})

createRuleTester().run("slice-exports", assertKindsRule, {
  valid: [
    {
      name: "Should classify constants, enums, view-maps, hooks, components, and runtime exports",
      filename: "/repo/src/common/lib/sample.tsx",
      code: `
        export const PAGE_SIZE = 20
        export const OrderStatus = { OPEN: "open", CLOSED: "closed" } as const
        export const STATUS_VIEW = { open: { icon: CheckIcon, label: "open" } }
        export const useCounter = () => 1
        export const Button = () => <button />
        export const Select = { Root: Button, Trigger: Button }
        export const formatPrice = (value: number) => String(value)
        export const queryClient = new QueryClient()
        export const UserSchema = v.object({})
        export const AuthContext = createContext(null)
        export type IgnoredType = string
      `,
    },
  ],
  invalid: [],
})
