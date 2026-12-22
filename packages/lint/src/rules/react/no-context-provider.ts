import { defineRule } from 'vite-plus/lint/plugins'

import { getMemberPath, unwrapExpression } from '../../lib/ast'

export const noContextProviderRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Prefer React 19 `<Context value={...}>` over `<Context.Provider value={...}>`.',
    },
    fixable: 'code',
    messages: {
      noContextProvider:
        'Use `<{{name}} value={...}>` instead of `<{{name}}.Provider value={...}>` in React 19.',
    },
  },
  createOnce(context) {
    let contextNames = new Set<string>()

    return {
      Program() {
        contextNames = new Set<string>()
      },
      VariableDeclarator(node) {
        if (node.id.type !== 'Identifier') return
        const init = unwrapExpression(node.init)
        if (!init || init.type !== 'CallExpression') return
        const calleePath = getMemberPath(init.callee)
        if (!calleePath) return
        if (calleePath[calleePath.length - 1] === 'createContext') {
          contextNames.add(node.id.name)
        }
      },
      JSXElement(node) {
        const openingName = node.openingElement.name
        if (openingName.type !== 'JSXMemberExpression') return
        if (openingName.property.name !== 'Provider') return

        const objectPath = getMemberPath(openingName.object)
        if (!objectPath || objectPath.length === 0) return

        const lastObjectName = objectPath[objectPath.length - 1]
        const fullObjectName = objectPath.join('.')
        const isReactContext =
          contextNames.has(fullObjectName) ||
          contextNames.has(lastObjectName) ||
          lastObjectName.endsWith('Context')

        if (!isReactContext) return

        context.report({
          node: openingName,
          messageId: 'noContextProvider',
          data: {
            name: fullObjectName,
          },
          fix(fixer) {
            const fixes = [fixer.replaceText(openingName, fullObjectName)]
            if (node.closingElement) {
              fixes.push(fixer.replaceText(node.closingElement.name, fullObjectName))
            }
            return fixes
          },
        })
      },
    }
  },
})
