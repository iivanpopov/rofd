import { defineRule } from "vite-plus/lint/plugins"

import { getConstantSource } from "../../lib/constant"
import { getNearestSliceContainer, inspectModule, isIndexFileName } from "../../lib/paths"
import { getExportedDeclarations } from "../../lib/slice-exports"

export const sliceContentRule = defineRule({
  meta: {
    schema: [{ enum: ["sveltekit"] }],
    type: "problem",
    docs: {
      description: "Check static exports in constants/ and component placement in SvelteKit.",
    },
    messages: {
      misplacedComponent: "Move Svelte component '{{name}}' into the owner's components/ slice.",
      invalidConstantsExport:
        "Slice 'constants/' may only export static constants, `as const` enums, and types. Move '{{name}}' out of 'constants/'.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const kit = context.options[0] === "sveltekit"
        const parsed = getConstantSource(context.filename, kit)
        if (!parsed) return

        const fileName = parsed.segments.at(-1)
        if (!fileName || isIndexFileName(fileName)) return

        const transit = inspectModule(parsed)?.kind === "family"
        const container = getNearestSliceContainer(parsed, transit)
        if (!container) return

        if (kit && fileName.endsWith(".svelte") && container.sliceSegment !== "components") {
          context.report({ node, messageId: "misplacedComponent", data: { name: fileName } })
          return
        }
        if (container.sliceSegment !== "constants") return
        for (const entry of getExportedDeclarations(node)) {
          if (entry.kind !== "constant") {
            context.report({
              node: entry.id,
              messageId: "invalidConstantsExport",
              data: { name: entry.name },
            })
          }
        }
      },
    }
  },
})
