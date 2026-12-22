import { defineRule } from "vite-plus/lint/plugins"

import { getConstEnumProperties } from "../../lib/constant"

const SCREAMING_SNAKE_CASE = /^[A-Z][A-Z0-9_]*$/
const LOWERCASE_VALUE = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/

export const constEnumStyleRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce SCREAMING_SNAKE_CASE keys and lowercase snake_case/kebab-case values on PascalCase `as const` enum objects.",
    },
    messages: {
      invalidEnumKey: "Key '{{key}}' in enum object '{{name}}' must be SCREAMING_SNAKE_CASE.",
      invalidEnumValue:
        "Value '{{value}}' in enum object '{{name}}' must be lowercase snake_case or kebab-case.",
    },
  },
  createOnce(context) {
    return {
      VariableDeclarator(node) {
        if (node.id.type !== "Identifier") return
        const name = node.id.name
        const stringProps = getConstEnumProperties(name, node.init)
        if (!stringProps) return

        for (const { keyNode, valueNode, key, value } of stringProps) {
          if (!SCREAMING_SNAKE_CASE.test(key)) {
            context.report({
              node: keyNode,
              messageId: "invalidEnumKey",
              data: { key, name },
            })
          }
          if (!LOWERCASE_VALUE.test(value)) {
            context.report({
              node: valueNode,
              messageId: "invalidEnumValue",
              data: { value, name },
            })
          }
        }
      },
    }
  },
})
