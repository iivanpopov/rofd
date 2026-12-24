import { defineRule } from "vite-plus/lint/plugins"

import { getConstantSource, getModuleConstants } from "../../lib/constant"
import { getNearestSliceContainer, inspectModule } from "../../lib/paths"
import { isKitRouteOption } from "../../lib/sveltekit"

export const constantPlacementRule = defineRule({
  meta: {
    schema: [{ enum: ["sveltekit"] }],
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
        const kit = context.options[0] === "sveltekit"
        const parsed = getConstantSource(context.filename, kit)
        if (!parsed) return
        if (kit && context.filename.endsWith(".svelte")) return
        const constants = getModuleConstants(node).filter(({ exportNames }) =>
          exportNames.some((name) => !kit || !isKitRouteOption(parsed, name)),
        )
        if (constants.length === 0) return
        const transit = inspectModule(parsed)?.kind === "family"
        const container = getNearestSliceContainer(parsed, transit)
        if (container?.sliceSegment === "constants") return
        const slice =
          parsed.layer === "routes" && !parsed.segments.includes("_")
            ? "_/constants/"
            : "constants/"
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
