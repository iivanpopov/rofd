import { defineRule } from "vite-plus/lint/plugins"

import { createImportSourceVisitor } from "../../lib/imports"
import {
  getRouteOwner,
  inspectModule,
  getModulePath,
  moduleImportPath,
  parseRofdPath,
  resolveImportPath,
} from "../../lib/paths"

export const importPathsRule = defineRule({
  meta: {
    schema: [{ enum: ["sveltekit"] }],
    type: "suggestion",
    docs: {
      description:
        "Require # layer aliases for cross-layer, cross-module, and deep imports from the route root instead of ../.. ladders.",
    },
    messages: {
      preferCrossLayerAlias:
        "Use '#{{layer}}/*' alias instead of cross-layer relative import '{{source}}'.",
      preferCrossModuleAlias:
        "Use '{{path}}' alias instead of cross-module relative import '{{source}}'.",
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

      if (target.layer === "modules" && target.segments.length > 0) {
        const root = getModulePath(target)
        if (importer.layer !== "modules" || getModulePath(importer) !== root) {
          const entry = inspectModule(target)?.kind === "family" && target.segments[1]
          context.report({
            node,
            messageId: "preferCrossModuleAlias",
            data: {
              path: moduleImportPath(
                entry ? `${root}/${entry}` : root,
                context.options[0] === "sveltekit",
              ),
              source,
            },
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
