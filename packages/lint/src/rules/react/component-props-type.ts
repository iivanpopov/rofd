import type { ESTree } from 'vite-plus/lint/plugins'

import { defineRule } from 'vite-plus/lint/plugins'

import type { FunctionNode } from '../../lib/ast'

import { isFunctionNode, unwrapExpression } from '../../lib/ast'
import { isHookName, isReactComponentFunction } from '../../lib/react'

const getParamTypeAnnotation = (param: ESTree.ParamPattern | undefined): ESTree.TSType | null => {
  if (!param) return null
  if (param.type === 'AssignmentPattern') {
    return getParamTypeAnnotation(param.left)
  }
  if ('typeAnnotation' in param && param.typeAnnotation?.type === 'TSTypeAnnotation') {
    return param.typeAnnotation.typeAnnotation
  }
  return null
}

const getTypeReferenceName = (typeNode: ESTree.TSType): string | null => {
  if (typeNode.type !== 'TSTypeReference') return null
  if (typeNode.typeName.type === 'Identifier') return typeNode.typeName.name
  return null
}

export const componentPropsTypeRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require named `<Component>Props` types for React components (no inline object props) and forbid `Props` suffix on non-component hook/function option types.',
    },
    messages: {
      noInlinePropsType:
        "Extract inline props type of component '{{name}}' to a named `interface {{expected}}`.",
      mismatchedPropsName:
        "Props type '{{actual}}' of component '{{name}}' should be named '{{expected}}'.",
      noPropsOnNonComponent:
        "Suffix `Props` is reserved for React components. Rename '{{actual}}' to use `Options` (e.g., '{{suggested}}').",
    },
  },
  createOnce(context) {
    const checkFunction = (fn: FunctionNode, name: string): void => {
      const firstParam = fn.params[0]
      const typeNode = getParamTypeAnnotation(firstParam)
      if (!typeNode) return

      if (isReactComponentFunction(fn, name)) {
        const expected = `${name}Props`

        if (typeNode.type === 'TSTypeLiteral') {
          context.report({
            node: typeNode,
            messageId: 'noInlinePropsType',
            data: { name, expected },
          })
          return
        }

        const refName = getTypeReferenceName(typeNode)
        if (refName && refName !== expected) {
          context.report({
            node: typeNode,
            messageId: 'mismatchedPropsName',
            data: {
              actual: refName,
              name,
              expected,
            },
          })
        }
        return
      }

      const refName = getTypeReferenceName(typeNode)
      if (refName && refName.endsWith('Props') && (isHookName(name) || /^[a-z]/.test(name))) {
        context.report({
          node: typeNode,
          messageId: 'noPropsOnNonComponent',
          data: {
            actual: refName,
            suggested: `${refName.slice(0, -'Props'.length)}Options`,
          },
        })
      }
    }

    return {
      VariableDeclarator(node) {
        if (node.id.type !== 'Identifier') return
        const init = unwrapExpression(node.init)
        if (!isFunctionNode(init)) return
        checkFunction(init, node.id.name)
      },
      FunctionDeclaration(node) {
        if (!node.id) return
        checkFunction(node, node.id.name)
      },
      TSInterfaceDeclaration(node) {
        if (/^Use[A-Z].*Props$/.test(node.id.name)) {
          context.report({
            node: node.id,
            messageId: 'noPropsOnNonComponent',
            data: {
              actual: node.id.name,
              suggested: `${node.id.name.slice(0, -'Props'.length)}Options`,
            },
          })
        }
      },
      TSTypeAliasDeclaration(node) {
        if (/^Use[A-Z].*Props$/.test(node.id.name)) {
          context.report({
            node: node.id,
            messageId: 'noPropsOnNonComponent',
            data: {
              actual: node.id.name,
              suggested: `${node.id.name.slice(0, -'Props'.length)}Options`,
            },
          })
        }
      },
    }
  },
})
