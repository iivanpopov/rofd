import { defineRule } from "vite-plus/lint/plugins"

import { findNodes } from "../../lib/ast"
import { getConstantSource } from "../../lib/constant"
import { getNearestSliceContainer, inspectModule, isIndexFileName } from "../../lib/paths"
import { isJsxNode } from "../../lib/react"
import { getExportedDeclarations } from "../../lib/slice-exports"

export const sliceContentRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Ensure exported declarations match the purpose of their owning ROFD slice (constants, hooks, components, lib).",
    },
    messages: {
      invalidConstantsExport:
        "Slice 'constants/' may only export static constants, `as const` enums, and types. Move '{{name}}' out of 'constants/'.",
      invalidHooksExport:
        "Slice 'hooks/' may only export hooks (`use*`) and types. Move '{{name}}' out of 'hooks/'.",
      invalidComponentsExport:
        "Slice 'components/' may only export React components and types. Move '{{name}}' out of 'components/'.",
      invalidLibExport:
        "Slice 'lib/' may not export React {{kind}} '{{name}}'. Move it to '{{targetSlice}}/'.",
      jsxInLib: "JSX is not allowed in 'lib/'. Move UI rendering to 'components/'.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const parsed = getConstantSource(context.filename)
        if (!parsed) return

        const fileName = parsed.segments.at(-1)
        if (!fileName || isIndexFileName(fileName)) return

        const transit = inspectModule(parsed)?.kind === "family"
        const container = getNearestSliceContainer(parsed, transit)
        if (!container) return

        const slice = container.sliceSegment
        if (slice === "lib") {
          const jsxNodes = findNodes(
            node,
            (current): current is typeof current => isJsxNode(current),
            { skipSubtree: (_current, parent) => isJsxNode(parent) },
          )
          for (const jsxNode of jsxNodes) {
            context.report({
              node: jsxNode,
              messageId: "jsxInLib",
            })
          }
        }

        const exports = getExportedDeclarations(node)
        if (exports.length === 0) return

        for (const entry of exports) {
          if (slice === "constants" && entry.kind !== "constant") {
            context.report({
              node: entry.id,
              messageId: "invalidConstantsExport",
              data: { name: entry.name },
            })
          } else if (slice === "hooks" && entry.kind !== "hook") {
            context.report({
              node: entry.id,
              messageId: "invalidHooksExport",
              data: { name: entry.name },
            })
          } else if (
            slice === "components" &&
            entry.kind !== "component" &&
            entry.kind !== "constant"
          ) {
            context.report({
              node: entry.id,
              messageId: "invalidComponentsExport",
              data: { name: entry.name },
            })
          } else if (slice === "lib" && (entry.kind === "hook" || entry.kind === "component")) {
            context.report({
              node: entry.id,
              messageId: "invalidLibExport",
              data: {
                name: entry.name,
                kind: entry.kind,
                targetSlice: entry.kind === "hook" ? "hooks" : "components",
              },
            })
          }
        }
      },
    }
  },
})
