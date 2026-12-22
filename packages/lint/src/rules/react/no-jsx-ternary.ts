import { defineRule } from 'vite-plus/lint/plugins'

export const noJsxTernaryRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow ternary expressions directly in JSX children; use separate `condition && ...` and `!condition && ...` branches.',
    },
    messages: {
      noJsxTernary:
        'Avoid ternary expressions in JSX children. Use separate `condition && ...` and `!condition && ...` branches instead.',
    },
  },
  createOnce(context) {
    return {
      ConditionalExpression(node) {
        const parent = node.parent
        if (!parent || parent.type !== 'JSXExpressionContainer') return
        const grandParent = parent.parent
        if (grandParent?.type === 'JSXElement' || grandParent?.type === 'JSXFragment') {
          context.report({
            node,
            messageId: 'noJsxTernary',
          })
        }
      },
    }
  },
})
