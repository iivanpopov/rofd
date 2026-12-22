import type { ESTree } from 'vite-plus/lint/plugins'

import { defineRule } from 'vite-plus/lint/plugins'

const isLengthMember = (node: ESTree.MemberExpression): boolean =>
  !node.computed && node.property.type === 'Identifier' && node.property.name === 'length'

const unwrapParent = (
  node: ESTree.Node,
): { expr: ESTree.Node; parent: ESTree.Node | null; isOptionalChain: boolean } => {
  let expr = node
  let isOptionalChain = node.type === 'MemberExpression' && node.optional

  while (expr.parent) {
    const parent = expr.parent
    if (parent.type === 'ChainExpression') {
      isOptionalChain = true
      expr = parent
      continue
    }
    if (parent.type === 'ParenthesizedExpression') {
      expr = parent
      continue
    }
    return { expr, parent, isOptionalChain }
  }

  return { expr, parent: null, isOptionalChain }
}

export const explicitLengthCheckRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require explicit numeric comparison (`.length > 0` or `.length === 0`) instead of truthy/falsy `.length` checks.',
    },
    fixable: 'code',
    messages: {
      useZeroComparison: 'Compare `.length === 0` explicitly instead of negating `.length`.',
      usePositiveComparison:
        'Compare `.length > 0` explicitly instead of using `.length` as a boolean.',
    },
  },
  createOnce(context) {
    return {
      MemberExpression(node) {
        if (!isLengthMember(node)) return

        const { expr, parent, isOptionalChain } = unwrapParent(node)
        if (!parent) return

        const lengthText = context.sourceCode.text.slice(expr.range[0], expr.range[1])

        if (parent.type === 'UnaryExpression' && parent.operator === '!') {
          const grandParent = parent.parent
          if (grandParent?.type === 'UnaryExpression' && grandParent.operator === '!') {
            context.report({
              node: grandParent,
              messageId: 'usePositiveComparison',
              fix: isOptionalChain
                ? undefined
                : (fixer) => fixer.replaceText(grandParent, `${lengthText} > 0`),
            })
            return
          }

          context.report({
            node: parent,
            messageId: 'useZeroComparison',
            fix: isOptionalChain
              ? undefined
              : (fixer) => fixer.replaceText(parent, `${lengthText} === 0`),
          })
          return
        }

        if (
          parent.type === 'CallExpression' &&
          parent.callee.type === 'Identifier' &&
          parent.callee.name === 'Boolean' &&
          parent.arguments.length === 1 &&
          parent.arguments[0] === expr
        ) {
          context.report({
            node: parent,
            messageId: 'usePositiveComparison',
            fix: isOptionalChain
              ? undefined
              : (fixer) => fixer.replaceText(parent, `${lengthText} > 0`),
          })
          return
        }

        if (
          (parent.type === 'IfStatement' ||
            parent.type === 'WhileStatement' ||
            parent.type === 'DoWhileStatement' ||
            parent.type === 'ForStatement' ||
            parent.type === 'ConditionalExpression') &&
          parent.test === expr
        ) {
          context.report({
            node: expr,
            messageId: 'usePositiveComparison',
            fix: isOptionalChain
              ? undefined
              : (fixer) => fixer.replaceText(expr, `${lengthText} > 0`),
          })
          return
        }

        if (
          parent.type === 'LogicalExpression' &&
          (parent.operator === '&&' || parent.operator === '||')
        ) {
          const isLeft = parent.left === expr
          const logicalParent = parent.parent
          const isLogicalInCondition =
            logicalParent?.type === 'IfStatement' ||
            logicalParent?.type === 'WhileStatement' ||
            logicalParent?.type === 'ConditionalExpression' ||
            logicalParent?.type === 'JSXExpressionContainer' ||
            logicalParent?.type === 'LogicalExpression'

          if (isLeft || (parent.operator === '&&' && isLogicalInCondition)) {
            context.report({
              node: expr,
              messageId: 'usePositiveComparison',
              fix: isOptionalChain
                ? undefined
                : (fixer) => fixer.replaceText(expr, `${lengthText} > 0`),
            })
          }
        }
      },
    }
  },
})
