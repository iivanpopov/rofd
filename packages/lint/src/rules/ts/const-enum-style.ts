import type { ESTree } from 'vite-plus/lint/plugins'

import { defineRule } from 'vite-plus/lint/plugins'

import { getStaticKeyName } from '../../lib/ast'

const PASCAL_CASE_WITH_LOWER = /^[A-Z][a-zA-Z0-9]*$/
const SCREAMING_SNAKE_CASE = /^[A-Z][A-Z0-9_]*$/
const LOWERCASE_VALUE = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/

const isAsConstObject = (node: ESTree.Node | null | undefined): ESTree.ObjectExpression | null => {
  if (!node || node.type !== 'TSAsExpression') return null
  const annotation = node.typeAnnotation
  const isConstAssertion =
    annotation.type === 'TSTypeReference' &&
    annotation.typeName.type === 'Identifier' &&
    annotation.typeName.name === 'const'

  if (!isConstAssertion) return null
  if (node.expression.type !== 'ObjectExpression') return null
  return node.expression
}

export const constEnumStyleRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Enforce SCREAMING_SNAKE_CASE keys and lowercase snake_case/kebab-case values on PascalCase `as const` enum objects.',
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
        if (node.id.type !== 'Identifier') return
        const name = node.id.name
        if (!PASCAL_CASE_WITH_LOWER.test(name) || !/[a-z]/.test(name)) return

        const objectExpr = isAsConstObject(node.init)
        if (!objectExpr || objectExpr.properties.length === 0) return

        const stringProps: {
          keyNode: ESTree.Node
          valueNode: ESTree.Node
          key: string
          value: string
        }[] = []

        for (const prop of objectExpr.properties) {
          if (prop.type !== 'Property' || prop.method || prop.kind !== 'init') return
          if (prop.value.type !== 'Literal' || typeof prop.value.value !== 'string') return
          const key = getStaticKeyName(prop.key)
          if (!key) return
          stringProps.push({
            keyNode: prop.key,
            valueNode: prop.value,
            key,
            value: prop.value.value,
          })
        }

        for (const { keyNode, valueNode, key, value } of stringProps) {
          if (!SCREAMING_SNAKE_CASE.test(key)) {
            context.report({
              node: keyNode,
              messageId: 'invalidEnumKey',
              data: { key, name },
            })
          }
          if (!LOWERCASE_VALUE.test(value)) {
            context.report({
              node: valueNode,
              messageId: 'invalidEnumValue',
              data: { value, name },
            })
          }
        }
      },
    }
  },
})
