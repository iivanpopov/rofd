import type { ESTree, Visitor } from "vite-plus/lint/plugins"

export type ImportSpecifierKind =
  | "import"
  | "export-named"
  | "export-all"
  | "dynamic-import"
  | "ts-import-type"

export interface ImportSourceInfo {
  source: string
  node: ESTree.Node
  kind: ImportSpecifierKind
  isTypeOnly: boolean
}

export const createImportSourceVisitor = (onImport: (info: ImportSourceInfo) => void): Visitor => ({
  ImportDeclaration(node) {
    if (typeof node.source.value !== "string") return
    onImport({
      source: node.source.value,
      node: node.source,
      kind: "import",
      isTypeOnly: node.importKind === "type",
    })
  },
  ExportNamedDeclaration(node) {
    if (!node.source || typeof node.source.value !== "string") return
    onImport({
      source: node.source.value,
      node: node.source,
      kind: "export-named",
      isTypeOnly: node.exportKind === "type",
    })
  },
  ExportAllDeclaration(node) {
    if (typeof node.source.value !== "string") return
    onImport({
      source: node.source.value,
      node: node.source,
      kind: "export-all",
      isTypeOnly: node.exportKind === "type",
    })
  },
  ImportExpression(node) {
    if (node.source.type !== "Literal" || typeof node.source.value !== "string") return
    onImport({
      source: node.source.value,
      node: node.source,
      kind: "dynamic-import",
      isTypeOnly: false,
    })
  },
  TSImportType(node) {
    if (typeof node.source.value !== "string") return
    onImport({
      source: node.source.value,
      node: node.source,
      kind: "ts-import-type",
      isTypeOnly: true,
    })
  },
})
