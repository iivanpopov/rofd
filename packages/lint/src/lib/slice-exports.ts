import type { ESTree } from "vite-plus/lint/plugins"

import type { IdentifierNode } from "./ast"
import { getMemberPath, getStaticKeyName, isFunctionNode, unwrapExpression } from "./ast"
import { getConstEnumProperties, isStaticData } from "./constant"
import { isComponentName, isHookName, isPascalCase, returnsJsx } from "./react"

export type ExportedDeclarationKind = "constant" | "hook" | "component" | "runtime"

export interface ExportedDeclaration {
  id: IdentifierNode
  name: string
  kind: ExportedDeclarationKind
}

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

export const classifyVariableExport = (
  name: string,
  init: ESTree.Node | null | undefined,
): ExportedDeclarationKind => {
  if (isHookName(name)) return "hook"
  if (getConstEnumProperties(name, init)) return "constant"
  if (isComponentExpression(name, init)) return "component"
  if (isStaticData(init)) return "constant"
  return "runtime"
}

export const getExportedDeclarations = (program: ESTree.Program): ExportedDeclaration[] => {
  const localDeclarations = new Map<string, ExportedDeclarationKind>()
  const exported: ExportedDeclaration[] = []

  const registerDeclaration = (declaration: ESTree.Declaration, isDirectExport: boolean): void => {
    if (declaration.type === "VariableDeclaration") {
      for (const declarator of declaration.declarations) {
        if (declarator.id.type !== "Identifier") continue
        const kind = classifyVariableExport(declarator.id.name, declarator.init)
        localDeclarations.set(declarator.id.name, kind)
        if (isDirectExport) {
          exported.push({ id: declarator.id, name: declarator.id.name, kind })
        }
      }
      return
    }

    if (declaration.type === "FunctionDeclaration" && declaration.id) {
      const name = declaration.id.name
      const kind: ExportedDeclarationKind = isHookName(name)
        ? "hook"
        : isComponentName(name) && returnsJsx(declaration)
          ? "component"
          : "runtime"
      localDeclarations.set(name, kind)
      if (isDirectExport) {
        exported.push({ id: declaration.id, name, kind })
      }
      return
    }

    if (declaration.type === "ClassDeclaration" && declaration.id) {
      localDeclarations.set(declaration.id.name, "runtime")
      if (isDirectExport) {
        exported.push({ id: declaration.id, name: declaration.id.name, kind: "runtime" })
      }
    }
  }

  for (const statement of program.body) {
    if (statement.type === "ExportNamedDeclaration") {
      if (statement.source || statement.exportKind === "type") continue
      if (statement.declaration) {
        registerDeclaration(statement.declaration, true)
      }
      continue
    }

    if (
      statement.type === "VariableDeclaration" ||
      statement.type === "FunctionDeclaration" ||
      statement.type === "ClassDeclaration"
    ) {
      registerDeclaration(statement, false)
    }
  }

  for (const statement of program.body) {
    if (statement.type !== "ExportNamedDeclaration") continue
    if (statement.source || statement.exportKind === "type") continue
    for (const specifier of statement.specifiers) {
      if (specifier.type !== "ExportSpecifier" || specifier.exportKind === "type") continue
      const localName = getStaticKeyName(specifier.local)
      if (!localName) continue
      const kind = localDeclarations.get(localName)
      if (!kind) continue
      const exportedNode = specifier.exported
      if (exportedNode.type !== "Identifier" || exportedNode.name === "default") continue
      exported.push({ id: exportedNode, name: exportedNode.name, kind })
    }
  }

  return exported
}
