import { defineRule } from "vite-plus/lint/plugins"

import { createImportSourceVisitor } from "../../lib/imports"
import { isAppRouteFile, parseRofdPath, resolveImportPath } from "../../lib/paths"

const isStyleImport = (source: string): boolean => /\.(?:css|scss|sass|less)$/.test(source)

export const routeIsolationRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Disallow importing route files from other route branches inside src/app/.",
    },
    messages: {
      forbiddenRouteImport:
        "Cannot import route file '{{source}}' inside src/app/. Use getRouteApi('<routeId>') or lift shared code to the nearest shared ancestor’s _/.",
    },
  },
  createOnce(context) {
    return createImportSourceVisitor(({ source, node }) => {
      if (isStyleImport(source)) return

      const importer = parseRofdPath(context.filename)
      if (!importer || importer.layer !== "app") return

      const resolved = resolveImportPath(context.filename, source)
      if (!resolved.parsed || resolved.parsed.layer !== "app") return
      if (!isAppRouteFile(resolved.parsed)) return

      if (resolved.parsed.relativePath === importer.relativePath) return

      context.report({
        node,
        messageId: "forbiddenRouteImport",
        data: { source },
      })
    })
  },
})
