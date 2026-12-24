import { defineRule } from "vite-plus/lint/plugins"

import { parseRofdPath } from "../../lib/paths"

export const noUnknownLayerRule = defineRule({
  meta: {
    schema: [{ enum: ["sveltekit"] }],
    type: "problem",
    docs: {
      description: "Disallow unknown top-level directories under src/ outside the ROFD layers.",
    },
    messages: {
      unknownLayer:
        "Unknown top-level directory '{{dir}}' under 'src/'. Use a configured ROFD layer or a root entry file.",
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
        if (
          context.options[0] === "sveltekit" &&
          /^src\/params\/index\.[jt]s$/.test(parsed.relativePath)
        ) {
          return
        }

        context.report({
          node,
          messageId: "unknownLayer",
          data: { dir },
        })
      },
    }
  },
})
