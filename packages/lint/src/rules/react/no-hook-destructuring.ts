import { defineRule } from "vite-plus/lint/plugins"

import { getStaticKeyName, unwrapExpression } from "../../lib/ast"
import { getHookCallName, isModelGroupKey } from "../../lib/react"

export const noHookDestructuringRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow object destructuring of hook return values (except top-level model hook groups: refs, state, queries, mutations, functions, features).",
    },
    messages: {
      noHookDestructuring:
        "Keep object result of `{{hook}}()` intact (e.g., `const result = {{hook}}()`) instead of destructuring its properties.",
    },
  },
  createOnce(context) {
    return {
      VariableDeclarator(node) {
        if (node.id.type !== "ObjectPattern") return
        const init = unwrapExpression(node.init)
        if (!init || init.type !== "CallExpression") return

        const hookName = getHookCallName(init)
        if (!hookName) return

        const properties = node.id.properties
        if (properties.length > 0) {
          const allAreModelGroups = properties.every((prop) => {
            if (prop.type !== "Property") return false
            const key = getStaticKeyName(prop.key)
            return key !== null && isModelGroupKey(key)
          })
          if (allAreModelGroups) return
        }

        context.report({
          node: node.id,
          messageId: "noHookDestructuring",
          data: {
            hook: hookName,
          },
        })
      },
    }
  },
})
