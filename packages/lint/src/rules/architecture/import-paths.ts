import { defineRule } from "vite-plus/lint/plugins"

import { createImportSourceVisitor } from "../../lib/imports"
import { getRouteOwner, parseRofdPath, resolveImportPath } from "../../lib/paths"

export const importPathsRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require # layer aliases for cross-layer and deep imports to the route root’s internal folder instead of ../.. ladders.",
    },
    messages: {
      preferCrossLayerAlias:
        "Use '#{{layer}}/*' alias instead of cross-layer relative import '{{source}}'.",
      preferAppRootAlias:
        "Use '#routes/_/*' alias instead of multi-level relative import '{{source}}' to the route root’s internal folder.",
    },
  },
  createOnce(context) {
    return createImportSourceVisitor(({ source, node }) => {
      const importer = parseRofdPath(context.filename)
      if (!importer?.layer) return
      if (importer.layer === "gen" || importer.layer === "test") return

      const resolved = resolveImportPath(context.filename, source)
      if (resolved.kind !== "relative" || !resolved.parsed?.layer) return

      const target = resolved.parsed
      if (target.projectRoot !== importer.projectRoot) return

      if (target.layer !== importer.layer) {
        context.report({
          node,
          messageId: "preferCrossLayerAlias",
          data: { layer: target.layer, source },
        })
        return
      }

      if (importer.layer === "routes" && target.layer === "routes") {
        const isTargetAppRootInternal = target.segments[0] === "_"
        const isImporterInAppRootInternal = importer.segments[0] === "_"
        const importerOwner = getRouteOwner(importer)

        if (
          isTargetAppRootInternal &&
          !isImporterInAppRootInternal &&
          importerOwner !== "" &&
          resolved.parentHops >= 1
        ) {
          context.report({
            node,
            messageId: "preferAppRootAlias",
            data: { source },
          })
        }
      }
    })
  },
})
