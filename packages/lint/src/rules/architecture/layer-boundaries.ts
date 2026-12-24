import { defineRule } from "vite-plus/lint/plugins"

import type { RofdLayer } from "../../lib/paths"
import { createImportSourceVisitor } from "../../lib/imports"
import { parseRofdPath, resolveImportPath } from "../../lib/paths"

const ALLOWED_TARGETS: Record<RofdLayer, ReadonlySet<RofdLayer>> = {
  common: new Set<RofdLayer>(["common"]),
  assets: new Set<RofdLayer>(["assets"]),
  gen: new Set<RofdLayer>(["gen"]),
  api: new Set<RofdLayer>(["common", "gen", "api"]),
  modules: new Set<RofdLayer>(["common", "api", "modules", "assets", "gen"]),
  routes: new Set<RofdLayer>(["common", "api", "modules", "routes", "assets", "gen"]),
  test: new Set<RofdLayer>(["common", "api", "modules", "routes", "assets", "gen", "test"]),
}

export const layerBoundariesRule = defineRule({
  meta: {
    schema: [{ enum: ["sveltekit"] }],
    type: "problem",
    docs: {
      description:
        "Enforce ROFD unidirectional layer import boundaries (common <- api <- modules <- routes).",
    },
    messages: {
      forbiddenLayerImport:
        "Layer '{{from}}' cannot import from '{{to}}' ('{{source}}'). Allowed direction: common <- api <- modules <- routes.",
      forbiddenTestImport: "Application source code cannot import from 'test/' ('{{source}}').",
    },
  },
  createOnce(context) {
    return createImportSourceVisitor(({ source, node }) => {
      const importer = parseRofdPath(context.filename)
      if (!importer) return
      if (importer.layer === "gen" || importer.layer === "test") return

      const target = resolveImportPath(context.filename, source).parsed
      let targetLayer = target?.layer
      if (target?.isSrcRootFile) targetLayer = "routes"
      if (context.options[0] === "sveltekit") {
        if (source.startsWith("$app/")) targetLayer = "routes"
        if (source === "#api") targetLayer = "gen"
      }
      if (!targetLayer) return

      if (targetLayer === "test") {
        context.report({
          node,
          messageId: "forbiddenTestImport",
          data: { source },
        })
        return
      }

      if (!importer.layer) return

      const allowed = ALLOWED_TARGETS[importer.layer]
      if (!allowed.has(targetLayer)) {
        context.report({
          node,
          messageId: "forbiddenLayerImport",
          data: {
            from: importer.layer,
            to: targetLayer,
            source,
          },
        })
      }
    })
  },
})
