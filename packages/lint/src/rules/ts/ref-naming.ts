import { defineRule } from "vite-plus/lint/plugins"

import { getMemberPath, unwrapExpression } from "../../lib/ast"

export const refNamingRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require variables initialized with `useRef()` to end with `Ref` (not `Reference`).",
    },
    messages: {
      requireRefSuffix:
        "Ref variable '{{name}}' initialized with `useRef()` must end with `Ref` (e.g., '{{suggested}}').",
      avoidReferenceSuffix:
        "Use the short `Ref` suffix instead of `Reference` in '{{name}}' (e.g., '{{suggested}}').",
    },
  },
  createOnce(context) {
    return {
      VariableDeclarator(node) {
        if (node.id.type !== "Identifier") return
        const init = unwrapExpression(node.init)
        if (!init || init.type !== "CallExpression") return

        const calleePath = getMemberPath(init.callee)
        if (!calleePath) return
        const calleeName = calleePath[calleePath.length - 1]
        if (calleeName !== "useRef") return

        const name = node.id.name
        if (name.endsWith("Reference")) {
          context.report({
            node: node.id,
            messageId: "avoidReferenceSuffix",
            data: {
              name,
              suggested: `${name.slice(0, -"Reference".length)}Ref`,
            },
          })
          return
        }

        if (!name.endsWith("Ref")) {
          context.report({
            node: node.id,
            messageId: "requireRefSuffix",
            data: {
              name,
              suggested: `${name}Ref`,
            },
          })
        }
      },
    }
  },
})
