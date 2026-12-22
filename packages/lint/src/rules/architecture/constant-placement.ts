import { defineRule } from "vite-plus/lint/plugins"

import { getConstantSource, getModuleConstants } from "../../lib/constant"
import { getNearestSliceContainer, inspectModule } from "../../lib/paths"

export const constantPlacementRule = defineRule({
  meta: {
    type: "problem",
    docs: { description: "Keep exported static data in the owning constants/ slice." },
    messages: {
      misplacedConstant:
        "Move exported constant '{{name}}' to a topic file in the owner's '{{slice}}' slice.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const parsed = getConstantSource(context.filename)
        if (!parsed) return
        const constants = getModuleConstants(node).filter((constant) => constant.isExported)
        if (constants.length === 0) return
        const transit = inspectModule(parsed)?.kind === "family"
        const container = getNearestSliceContainer(parsed, transit)
        if (container?.sliceSegment === "constants") return
        const slice =
          parsed.layer === "app" && !parsed.segments.includes("_") ? "_/constants/" : "constants/"
        for (const { id } of constants) {
          context.report({
            node: id,
            messageId: "misplacedConstant",
            data: { name: id.name, slice },
          })
        }
      },
    }
  },
})
