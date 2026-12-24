import { defineRule } from "vite-plus/lint/plugins"

import { createImportSourceVisitor } from "../../lib/imports"
import { isRouteFile, parseRofdPath, resolveImportPath } from "../../lib/paths"
import { isKitRouteTestImport } from "../../lib/sveltekit"

const isStyleImport = (source: string): boolean => /\.(?:css|scss|sass|less)$/.test(source)

export const routeIsolationRule = defineRule({
  meta: {
    schema: [{ enum: ["sveltekit"] }],
    type: "problem",
    docs: {
      description: "Disallow importing route files from other route branches in the route tree.",
    },
    messages: {
      forbiddenRouteImport:
        "Cannot import route file '{{source}}' in the route tree. Lift shared code to the nearest shared ancestor’s _/.",
    },
  },
  createOnce(context) {
    return createImportSourceVisitor(({ source, node }) => {
      if (isStyleImport(source)) return
      if (context.options[0] === "sveltekit" && /^\.\/\$types(?:\.js)?$/.test(source)) return

      const importer = parseRofdPath(context.filename)
      if (!importer || (importer.layer !== "routes" && !importer.isSrcRootFile)) return
      if (
        context.options[0] === "sveltekit" &&
        isKitRouteTestImport(importer.segments.at(-1) ?? "", source)
      ) {
        return
      }

      const resolved = resolveImportPath(context.filename, source)
      if (resolved.parsed?.layer !== "routes") return
      if (!isRouteFile(resolved.parsed)) return

      if (resolved.parsed.relativePath === importer.relativePath) return

      context.report({
        node,
        messageId: "forbiddenRouteImport",
        data: { source },
      })
    })
  },
})
