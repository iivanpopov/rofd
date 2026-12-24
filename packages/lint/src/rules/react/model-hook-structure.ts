import type { ESTree } from "vite-plus/lint/plugins"
import { defineRule } from "vite-plus/lint/plugins"

import type { FunctionNode } from "../../lib/ast"
import { getStaticKeyName, isFunctionNode, unwrapExpression } from "../../lib/ast"
import { getHookCallName, isHookName, isModelGroupKey, MODEL_HOOK_GROUPS } from "../../lib/react"

const GROUP_ORDER = new Map<string, number>(MODEL_HOOK_GROUPS.map((group, index) => [group, index]))

const MODEL_HOOK_NAME_HINT = /^use[A-Z].*(?:Page|Form|Modal|Drawer|Dialog|Overlay|Section)$/

const getDirectReturnedObject = (fn: FunctionNode): ESTree.ObjectExpression | null => {
  if (!fn.body) return null
  if (fn.body.type !== "BlockStatement") {
    const unwrapped = unwrapExpression(fn.body)
    return unwrapped?.type === "ObjectExpression" ? unwrapped : null
  }

  for (let i = fn.body.body.length - 1; i >= 0; i -= 1) {
    const stmt = fn.body.body[i]
    if (stmt.type === "ReturnStatement" && stmt.argument) {
      const unwrapped = unwrapExpression(stmt.argument)
      if (unwrapped?.type === "ObjectExpression") return unwrapped
    }
  }
  return null
}

const checkGroupOrder = (
  entries: Array<{ key: string; node: ESTree.Node }>,
  onOrderError: (node: ESTree.Node, key: string, prevKey: string) => void,
): void => {
  let lastOrder = -1
  let lastKey = ""

  for (const entry of entries) {
    const order = GROUP_ORDER.get(entry.key)
    if (order === undefined) continue
    if (order < lastOrder) {
      onOrderError(entry.node, entry.key, lastKey)
      return
    }
    lastOrder = order
    lastKey = entry.key
  }
}

export const modelHookStructureRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce the 6 canonical model hook groups (refs, state, queries, mutations, functions, features) and their order in both return objects and destructuring.",
    },
    messages: {
      unknownModelGroup:
        "Unknown top-level group '{{key}}' in model hook return. Allowed groups: refs, state, queries, mutations, functions, features.",
      invalidGroupOrder:
        "Model hook group '{{key}}' must appear before '{{prevKey}}'. Canonical order: refs, state, queries, mutations, functions, features.",
    },
  },
  createOnce(context) {
    const checkHookFunction = (fn: FunctionNode, name: string): void => {
      if (!isHookName(name)) return
      const returnedObj = getDirectReturnedObject(fn)
      if (!returnedObj || returnedObj.properties.length === 0) return

      const keys: Array<{ key: string; node: ESTree.Node }> = []
      let modelKeyCount = 0

      for (const prop of returnedObj.properties) {
        if (prop.type !== "Property") continue
        const key = getStaticKeyName(prop.key)
        if (!key) continue
        keys.push({ key, node: prop.key })
        if (isModelGroupKey(key)) {
          modelKeyCount += 1
        }
      }

      const isModelReturn =
        modelKeyCount >= 2 || (modelKeyCount >= 1 && MODEL_HOOK_NAME_HINT.test(name))

      if (!isModelReturn) return

      for (const entry of keys) {
        if (!isModelGroupKey(entry.key)) {
          context.report({
            node: entry.node,
            messageId: "unknownModelGroup",
            data: { key: entry.key },
          })
        }
      }

      checkGroupOrder(keys, (node, key, prevKey) => {
        context.report({
          node,
          messageId: "invalidGroupOrder",
          data: { key, prevKey },
        })
      })
    }

    return {
      VariableDeclarator(node) {
        if (node.id.type === "Identifier") {
          const init = unwrapExpression(node.init)
          if (isFunctionNode(init)) {
            checkHookFunction(init, node.id.name)
          }
          return
        }

        if (node.id.type === "ObjectPattern") {
          const init = unwrapExpression(node.init)
          if (init?.type !== "CallExpression") return
          if (!getHookCallName(init)) return

          const entries: Array<{ key: string; node: ESTree.Node }> = []
          for (const prop of node.id.properties) {
            if (prop.type !== "Property") return
            const key = getStaticKeyName(prop.key)
            if (!key || !isModelGroupKey(key)) return
            entries.push({ key, node: prop.key })
          }

          if (entries.length < 2) return

          checkGroupOrder(entries, (errNode, key, prevKey) => {
            context.report({
              node: errNode,
              messageId: "invalidGroupOrder",
              data: { key, prevKey },
            })
          })
        }
      },
      FunctionDeclaration(node) {
        if (!node.id) return
        checkHookFunction(node, node.id.name)
      },
    }
  },
})
