import { defineRule } from "vite-plus/lint/plugins"

const SCREAMING_SNAKE_CASE = /^[A-Z0-9_]+$/

const BRAND_NORMALIZATIONS: Array<[RegExp, string]> = [
  [/OAuth/g, "Oauth"],
  [/GraphQL/g, "Graphql"],
  [/WebSocket/g, "Websocket"],
]

const TRAILING_ACRONYM = /[a-z][A-Z]{2,}$/
const THREE_PLUS_CAPS = /[A-Z]{3,}[a-z]/
const TWO_LETTER_ACRONYM_BEFORE_WORD = /(?:^|[a-z])(?:UI|ID|DB|IO|OS|IP|JS|TS)[A-Z][a-z]/

export const hasUppercaseAbbreviation = (name: string): boolean => {
  if (name.length <= 2) return false
  if (SCREAMING_SNAKE_CASE.test(name)) return false

  let normalized = name
  for (const [pattern, replacement] of BRAND_NORMALIZATIONS) {
    normalized = normalized.replace(pattern, replacement)
  }

  return (
    TRAILING_ACRONYM.test(normalized) ||
    THREE_PLUS_CAPS.test(normalized) ||
    TWO_LETTER_ACRONYM_BEFORE_WORD.test(normalized)
  )
}

export const namingAbbreviationsRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce camelCase/PascalCase word casing for abbreviations (e.g., `userId`, `ApiUrlConfig`, `httpClient`).",
    },
    messages: {
      invalidAbbreviation:
        "Format abbreviations as regular words in camelCase/PascalCase (avoid uppercase acronyms in '{{name}}').",
    },
  },
  createOnce(context) {
    const checkIdentifier = (
      node: { name: string } & Parameters<typeof context.report>[0]["node"],
    ): void => {
      if (hasUppercaseAbbreviation(node.name)) {
        context.report({
          node,
          messageId: "invalidAbbreviation",
          data: { name: node.name },
        })
      }
    }

    return {
      VariableDeclarator(node) {
        if (node.id.type === "Identifier") {
          checkIdentifier(node.id)
        }
      },
      FunctionDeclaration(node) {
        if (node.id) {
          checkIdentifier(node.id)
        }
      },
      TSInterfaceDeclaration(node) {
        checkIdentifier(node.id)
      },
      TSTypeAliasDeclaration(node) {
        checkIdentifier(node.id)
      },
      ClassDeclaration(node) {
        if (node.id) {
          checkIdentifier(node.id)
        }
      },
    }
  },
})
