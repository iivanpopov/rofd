import { defineRule } from "vite-plus/lint/plugins"

export const noTsEnumRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow TypeScript `enum` declarations in favor of `as const` objects with derived union types.",
    },
    messages: {
      noTsEnum:
        "Avoid TypeScript `enum {{name}}`. Declare a PascalCase `as const` object with SCREAMING_SNAKE_CASE keys and a derived union type instead.",
    },
  },
  createOnce(context) {
    return {
      TSEnumDeclaration(node) {
        context.report({
          node,
          messageId: "noTsEnum",
          data: {
            name: node.id.name,
          },
        })
      },
    }
  },
})
