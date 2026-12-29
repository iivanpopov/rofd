import type { ESTree } from "vite-plus/lint/plugins"
import { defineRule } from "vite-plus/lint/plugins"

import { unwrapExpression } from "../../lib/ast"

const getInlinePropsType = (node: ESTree.VariableDeclarator) => {
  const call = unwrapExpression(node.init)
  if (
    call?.type !== "CallExpression" ||
    call.callee.type !== "Identifier" ||
    call.callee.name !== "$props"
  ) {
    return
  }
  const annotation =
    node.id.typeAnnotation?.typeAnnotation ??
    call.typeArguments?.params[0] ??
    (node.init?.type === "TSAsExpression" || node.init?.type === "TSSatisfiesExpression"
      ? node.init.typeAnnotation
      : undefined)
  return annotation?.type === "TSTypeReference" ? undefined : annotation
}

export const sveltePropsTypeRule = defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Use a named type for Svelte component props." },
    messages: {
      inlineProps: "Extract the inline props type, e.g. let { id }: Props = $props().",
    },
  },
  createOnce(context) {
    return {
      VariableDeclarator(node) {
        if (!context.filename.endsWith(".svelte")) return
        const annotation = getInlinePropsType(node)
        if (annotation) {
          context.report({ node: annotation, messageId: "inlineProps" })
        }
      },
    }
  },
})
