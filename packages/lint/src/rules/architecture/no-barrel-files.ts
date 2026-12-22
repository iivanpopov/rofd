import { defineRule } from "vite-plus/lint/plugins"

import {
  getNearestSliceContainer,
  isIndexFileName,
  STANDARD_SLICES,
  inspectModule,
  parseRofdPath,
} from "../../lib/paths"

export const noBarrelFilesRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Disallow layer-level, slice-level and internal (_) barrel index files.",
    },
    messages: {
      forbiddenLayerBarrel: "Layer-level barrel '{{path}}' is forbidden.",
      forbiddenInternalBarrel: "Internal folder barrel '{{path}}' is forbidden.",
      forbiddenSliceBarrel:
        "Slice-level barrel '{{path}}' is forbidden. Import concrete modules directly.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const parsed = parseRofdPath(context.filename)
        if (!parsed || !parsed.layer) return
        if (parsed.layer === "gen" || parsed.layer === "test" || parsed.layer === "assets") return

        const segments = parsed.segments
        if (segments.length === 0) return

        const fileName = segments[segments.length - 1]
        if (!isIndexFileName(fileName)) return

        if (segments.length === 1) {
          if (parsed.layer === "app" && /\.[jt]sx$/.test(fileName)) return
          context.report({
            node,
            messageId: "forbiddenLayerBarrel",
            data: { path: parsed.relativePath },
          })
          return
        }

        const parentDir = segments[segments.length - 2]

        if (parentDir === "_") {
          context.report({
            node,
            messageId: "forbiddenInternalBarrel",
            data: { path: parsed.relativePath },
          })
          return
        }

        if (parsed.layer === "api") return
        if (!STANDARD_SLICES.has(parentDir) && parentDir !== "types") return
        const container = getNearestSliceContainer(parsed, inspectModule(parsed)?.kind === "family")
        if (container?.restSegments.length === 1) {
          context.report({
            node,
            messageId: "forbiddenSliceBarrel",
            data: { path: parsed.relativePath },
          })
        }
      },
    }
  },
})
