import path from "node:path"

import { defineRule } from "vite-plus/lint/plugins"

import { normalizePath } from "../../lib/paths"

const CONFIG_FILE_REGEX = /\.config\.[cm]?[jt]sx?$/

const isConfigFile = (filePath: string): boolean => {
  const baseName = path.posix.basename(normalizePath(filePath))
  return CONFIG_FILE_REGEX.test(baseName)
}

export const noDefaultExportRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Disallow default exports except in *.config.* files.",
    },
    messages: {
      noDefaultExport:
        "Prefer named exports over default exports (allowed only in *.config.* files).",
    },
  },
  createOnce(context) {
    return {
      ExportDefaultDeclaration(node) {
        if (isConfigFile(context.filename)) return
        context.report({ node, messageId: "noDefaultExport" })
      },
      ExportNamedDeclaration(node) {
        if (isConfigFile(context.filename)) return
        for (const specifier of node.specifiers) {
          if (specifier.type !== "ExportSpecifier") continue
          const exportedName =
            specifier.exported.type === "Identifier"
              ? specifier.exported.name
              : specifier.exported.value
          if (exportedName === "default") {
            context.report({ node: specifier, messageId: "noDefaultExport" })
          }
        }
      },
    }
  },
})
