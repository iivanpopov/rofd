import type { ESTree } from 'vite-plus/lint/plugins'

import { defineRule } from 'vite-plus/lint/plugins'

import {
  getEnclosingFunction,
  getStaticKeyName,
  isFunctionNode,
  unwrapExpression,
} from '../../lib/ast'
import { getHookCallName } from '../../lib/react'

const HANDLE_PREFIX = /^handle[A-Z]/
const ON_PREFIX = /^on[A-Z]/

const isCallbackType = (typeNode: ESTree.TSType | null | undefined): boolean => {
  if (!typeNode) return false
  if (typeNode.type === 'TSFunctionType') return true
  if (typeNode.type === 'TSUnionType') {
    return typeNode.types.some((member) => isCallbackType(member))
  }
  if (typeNode.type === 'TSParenthesizedType') {
    return isCallbackType(typeNode.typeAnnotation)
  }
  return false
}

const isHandlerInitializer = (node: ESTree.Node | null | undefined): boolean => {
  const unwrapped = unwrapExpression(node)
  if (!unwrapped) return false
  if (isFunctionNode(unwrapped)) return true
  const candidate = unwrapped as ESTree.Node
  if (candidate.type === 'CallExpression' && getHookCallName(candidate) === 'useCallback') {
    return true
  }
  return false
}

const checkTypeMembers = (
  members: ESTree.TSSignature[],
  typeName: string,
  report: (node: ESTree.Node, key: string) => void,
): void => {
  if (!typeName.endsWith('Props') && !typeName.endsWith('Options')) return

  for (const member of members) {
    if (member.type === 'TSPropertySignature') {
      const key = getStaticKeyName(member.key)
      if (!key || !HANDLE_PREFIX.test(key)) continue
      if (isCallbackType(member.typeAnnotation?.typeAnnotation)) {
        report(member.key, key)
      }
    } else if (member.type === 'TSMethodSignature') {
      const key = getStaticKeyName(member.key)
      if (!key || !HANDLE_PREFIX.test(key)) continue
      report(member.key, key)
    }
  }
}

export const handlerNamingRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Enforce `handleX` for handler functions and `onX` for callback props and options.',
    },
    messages: {
      useOnForContract:
        "Callback contract property '{{name}}' should use the `onX` prefix (e.g., '{{suggested}}').",
      useHandleForFunction:
        "Handler function '{{name}}' should use the `handleX` prefix (e.g., '{{suggested}}').",
    },
  },
  createOnce(context) {
    const reportContract = (node: ESTree.Node, key: string): void => {
      context.report({
        node,
        messageId: 'useOnForContract',
        data: {
          name: key,
          suggested: `on${key.slice('handle'.length)}`,
        },
      })
    }

    const reportHandler = (node: ESTree.Node, key: string): void => {
      context.report({
        node,
        messageId: 'useHandleForFunction',
        data: {
          name: key,
          suggested: `handle${key.slice('on'.length)}`,
        },
      })
    }

    return {
      TSInterfaceDeclaration(node) {
        checkTypeMembers(node.body.body, node.id.name, reportContract)
      },
      TSTypeAliasDeclaration(node) {
        if (node.typeAnnotation.type === 'TSTypeLiteral') {
          checkTypeMembers(node.typeAnnotation.members, node.id.name, reportContract)
        }
      },
      VariableDeclarator(node) {
        if (node.id.type !== 'Identifier') return
        if (!ON_PREFIX.test(node.id.name)) return
        if (!getEnclosingFunction(node)) return
        if (!isHandlerInitializer(node.init)) return

        reportHandler(node.id, node.id.name)
      },
      Property(node) {
        const propKey = getStaticKeyName(node.key)
        if (propKey !== 'functions') return
        if (node.value.type !== 'ObjectExpression') return
        if (node.parent?.type !== 'ObjectExpression') return
        if (node.parent.parent?.type !== 'ReturnStatement') return

        for (const fnProp of node.value.properties) {
          if (fnProp.type !== 'Property') continue
          const name = getStaticKeyName(fnProp.key)
          if (name && ON_PREFIX.test(name)) {
            reportHandler(fnProp.key, name)
          }
        }
      },
    }
  },
})
