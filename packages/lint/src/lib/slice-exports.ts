import type { ESTree } from "vite-plus/lint/plugins"

import type { IdentifierNode } from "./ast"
import { getStaticKeyName } from "./ast"
import { getConstEnumProperties, isStaticData } from "./constant"

export type ExportedDeclarationKind = "constant" | "hook" | "component" | "runtime"

export interface ExportedDeclaration {
  id: IdentifierNode
  name: string
  kind: ExportedDeclarationKind
}

export const getExportedDeclarations = (
  program: ESTree.Program,
  classify: (name: string, init: ESTree.Node | null) => ExportedDeclarationKind = (name, init) =>
    getConstEnumProperties(name, init) || isStaticData(init) ? "constant" : "runtime",
): ExportedDeclaration[] => {
  const localDeclarations = new Map<string, ExportedDeclarationKind>()
  const exported: ExportedDeclaration[] = []

  const registerDeclaration = (declaration: ESTree.Declaration, isDirectExport: boolean): void => {
    if (declaration.type === "VariableDeclaration") {
      for (const declarator of declaration.declarations) {
        if (declarator.id.type !== "Identifier") continue
        const kind = classify(declarator.id.name, declarator.init)
        localDeclarations.set(declarator.id.name, kind)
        if (isDirectExport) {
          exported.push({ id: declarator.id, name: declarator.id.name, kind })
        }
      }
      return
    }

    if (declaration.type === "FunctionDeclaration" && declaration.id) {
      const name = declaration.id.name
      const kind = classify(name, declaration)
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
