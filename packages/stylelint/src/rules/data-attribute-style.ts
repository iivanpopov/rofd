import type { Rule } from "stylelint"
import stylelint from "stylelint"

import { extractAttributeTokens, isInsideGlobalBlock } from "../lib/selectors"

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint

const KEBAB_DATA_ATTR = /^data-[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/

export const dataAttributeStyleRuleName = "rofd/data-attribute-style"

export const dataAttributeStyleMessages = ruleMessages(dataAttributeStyleRuleName, {
  invalidCase: (name: string) =>
    `Data attribute "${name}" must use kebab-case (for example, "data-variant").`,
  noBooleanValue: (raw: string, name: string) =>
    `Boolean data attribute "${raw}" must use presence-only syntax "[${name}]" without "true"/"false".`,
  legacyUiSize: () => 'Use "data-size" instead of legacy "data-ui-size".',
})

const ruleFunction: Rule = (primary) => (root, result) => {
  const isValid = validateOptions(result, dataAttributeStyleRuleName, {
    actual: primary,
    possible: [true],
  })
  if (!isValid) return

  const svelte = root.source?.input.file?.endsWith(".svelte")
  root.walkRules((ruleNode) => {
    if (svelte && isInsideGlobalBlock(ruleNode)) return
    const attributes = extractAttributeTokens(ruleNode.selector)

    for (const attr of attributes) {
      if (svelte && attr.isInsideGlobal) continue
      if (!attr.name.toLowerCase().startsWith("data-")) continue

      if (attr.name === "data-ui-size") {
        report({
          result,
          ruleName: dataAttributeStyleRuleName,
          message: dataAttributeStyleMessages.legacyUiSize(),
          node: ruleNode,
          word: attr.name,
        })
        continue
      }

      if (!KEBAB_DATA_ATTR.test(attr.name)) {
        report({
          result,
          ruleName: dataAttributeStyleRuleName,
          message: dataAttributeStyleMessages.invalidCase(attr.name),
          node: ruleNode,
          word: attr.name,
        })
      }

      if (attr.value === "true" || attr.value === "false") {
        report({
          result,
          ruleName: dataAttributeStyleRuleName,
          message: dataAttributeStyleMessages.noBooleanValue(attr.raw, attr.name),
          node: ruleNode,
          word: attr.raw,
        })
      }
    }
  })
}

ruleFunction.ruleName = dataAttributeStyleRuleName
ruleFunction.messages = dataAttributeStyleMessages
ruleFunction.meta = {
  url: "https://github.com/iivanpopov/rofd",
}

export const dataAttributeStylePlugin = createPlugin(dataAttributeStyleRuleName, ruleFunction)
