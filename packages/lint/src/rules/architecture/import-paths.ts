import { defineRule } from "vite-plus/lint/plugins"

import { createImportSourceVisitor } from "../../lib/imports"
import {
  getAppRouteOwner,
  inspectModule,
  getModulePath,
  parseRofdPath,
  resolveImportPath,
} from "../../lib/paths"

export const importPathsRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require # layer aliases for cross-layer, cross-module, and deep app-root imports instead of ../.. ladders.",
    },
    messages: {
      preferCrossLayerAlias:
        "Use '#{{layer}}/*' alias instead of cross-layer relative import '{{source}}'.",
      preferCrossModuleAlias:
        "Use '#app/{{module}}' alias instead of cross-module relative import '{{source}}'.",
      preferAppRootAlias:
        "Use '#app/_/*' alias instead of multi-level relative import '{{source}}' to app root internal folder.",
    },
  },
  createOnce(context) {
    return createImportSourceVisitor(({ source, node }) => {
      const importer = parseRofdPath(context.filename)
      if (!importer || !importer.layer) return
      if (importer.layer === "gen" || importer.layer === "test") return

      const resolved = resolveImportPath(context.filename, source)
      if (resolved.kind !== "relative" || !resolved.parsed?.layer) return

      const target = resolved.parsed

      if (target.layer === "modules" && target.segments.length > 0) {
        const root = getModulePath(target)
        if (importer.layer !== "modules" || getModulePath(importer) !== root) {
          const entry = inspectModule(target)?.kind === "family" && target.segments[1]
          context.report({
            node,
            messageId: "preferCrossModuleAlias",
            data: { module: entry ? `${root}/${entry}` : root, source },
          })
        }
        return
      }

      if (target.layer !== importer.layer) {
        context.report({
          node,
          messageId: "preferCrossLayerAlias",
          data: { layer: target.layer, source },
        })
        return
      }

      if (importer.layer === "app" && target.layer === "app") {
        const isTargetAppRootInternal = target.segments[0] === "_"
        const isImporterInAppRootInternal = importer.segments[0] === "_"
        const importerOwner = getAppRouteOwner(importer)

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
