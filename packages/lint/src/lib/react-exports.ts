import type { ESTree } from "vite-plus/lint/plugins"

import type { ExportedDeclarationKind } from "./slice-exports"
import { getMemberPath, getStaticKeyName, isFunctionNode, unwrapExpression } from "./ast"
import { getConstEnumProperties, isStaticData } from "./constant"
import { isComponentName, isHookName, isPascalCase, returnsJsx } from "./react"

const COMPONENT_WRAPPERS = new Set(["memo", "forwardRef", "lazy"])

const isComponentExpression = (
  name: string,
  expression: ESTree.Node | null | undefined,
): boolean => {
  if (!isComponentName(name)) return false
  const node = unwrapExpression(expression)
  if (!node) return false

  if (isFunctionNode(node)) {
    return returnsJsx(node)
  }

  if (node.type === "CallExpression") {
    const calleePath = getMemberPath(node.callee)
    const calleeName = calleePath?.at(-1)
    if (calleeName && COMPONENT_WRAPPERS.has(calleeName)) return true
    if (calleePath?.join(".") === "Object.assign" && node.arguments.length > 0) {
      return isComponentExpression(name, node.arguments[0])
    }
    return false
  }

  if (node.type === "ObjectExpression" && node.properties.length > 0) {
    return node.properties.every((prop) => {
      if (prop.type !== "Property" || prop.computed) return false
      const key = getStaticKeyName(prop.key)
      return key !== null && isPascalCase(key)
    })
  }

  if (node.type === "Identifier" && isPascalCase(node.name)) {
    return true
  }

  return false
}

export const classifyReactExport = (
  name: string,
  init: ESTree.Node | null | undefined,
): ExportedDeclarationKind => {
  if (isHookName(name)) return "hook"
  if (getConstEnumProperties(name, init)) return "constant"
  if (isComponentExpression(name, init)) return "component"
  if (isStaticData(init)) return "constant"
  return "runtime"
}
