import { defineRule } from "vite-plus/lint/plugins"

export const noReactDefaultImportRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require named imports from 'react' instead of default `import React` or namespace `import * as React`.",
    },
    messages: {
      noDefaultReactImport: "Use named imports from 'react' instead of default `import React`.",
      noNamespaceReactImport: "Use named imports from 'react' instead of `import * as React`.",
    },
  },
  createOnce(context) {
    return {
      ImportDeclaration(node) {
        if (node.source.value !== "react") return

        for (const specifier of node.specifiers) {
          if (specifier.type === "ImportDefaultSpecifier") {
            context.report({
              node: specifier,
              messageId: "noDefaultReactImport",
            })
          } else if (specifier.type === "ImportNamespaceSpecifier") {
            context.report({
              node: specifier,
              messageId: "noNamespaceReactImport",
            })
          }
        }
      },
    }
  },
})
