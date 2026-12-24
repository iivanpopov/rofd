import { defineRule } from "vite-plus/lint/plugins"

import { CONSTANT_NAME, getConstantSource, getModuleConstants } from "../../lib/constant"
import { isKitRouteOption } from "../../lib/sveltekit"

export const constantNamingRule = defineRule({
  meta: {
    schema: [{ enum: ["sveltekit"] }],
    type: "suggestion",
    docs: { description: "Require SCREAMING_SNAKE_CASE for module-level ROFD constants." },
    messages: {
      invalidConstantName:
        "Name constant '{{name}}' in SCREAMING_SNAKE_CASE, e.g. '{{suggested}}'.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const kit = context.options[0] === "sveltekit"
        const parsed = getConstantSource(context.filename, kit)
        if (!parsed || (kit && context.filename.endsWith(".svelte"))) return
        for (const constant of getModuleConstants(node)) {
          if (constant.isEnum) continue
          for (const id of [constant.id, ...constant.aliases]) {
            if (CONSTANT_NAME.test(id.name)) continue
            if (
              kit &&
              constant.exportNames.includes(id.name) &&
              isKitRouteOption(parsed, id.name)
            ) {
              continue
            }
            const normalized = id.name
              .replaceAll(/([a-z0-9])([A-Z])/g, "$1_$2")
              .replaceAll(/([A-Z])([A-Z][a-z])/g, "$1_$2")
              .replaceAll(/[^a-zA-Z0-9]+/g, "_")
              .replaceAll(/^_|_$/g, "")
              .toUpperCase()
            const suggested = CONSTANT_NAME.test(normalized) ? normalized : "APP_NAME"
            context.report({
              node: id,
              messageId: "invalidConstantName",
              data: { name: id.name, suggested },
            })
          }
        }
      },
    }
  },
})
