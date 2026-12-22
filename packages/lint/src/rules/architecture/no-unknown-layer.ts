import { defineRule } from "vite-plus/lint/plugins"

import { parseRofdPath } from "../../lib/paths"

export const noUnknownLayerRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow unknown top-level directories under src/ outside the ROFD layers (app, api, common, assets).",
    },
    messages: {
      unknownLayer:
        "Unknown top-level directory '{{dir}}' under 'src/'. Allowed layers: app, api, common, assets (or root entry files directly under src/).",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const parsed = parseRofdPath(context.filename)
        if (!parsed) return
        if (parsed.layer !== null || parsed.isSrcRootFile) return

        const dir = parsed.segments[0]
        if (!dir) return

        context.report({
          node,
          messageId: "unknownLayer",
          data: { dir },
        })
      },
    }
  },
})
