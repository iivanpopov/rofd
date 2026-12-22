import { defineRule } from "vite-plus/lint/plugins"

import { CONSTANT_NAME, getConstantSource, getModuleConstants } from "../../lib/constant"

export const constantNamingRule = defineRule({
  meta: {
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
        if (!getConstantSource(context.filename)) return
        for (const constant of getModuleConstants(node)) {
          if (constant.isEnum) continue
          for (const id of [constant.id, ...constant.aliases]) {
            if (CONSTANT_NAME.test(id.name)) continue
            const normalized = id.name
              .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
              .replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
              .replace(/[^a-zA-Z0-9]+/g, "_")
              .replace(/^_|_$/g, "")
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
