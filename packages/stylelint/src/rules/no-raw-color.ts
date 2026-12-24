import type { Rule } from "stylelint"
import stylelint from "stylelint"

import { isScopedStyleFile } from "../lib/selectors"
import { findRawColors, isColorProperty } from "../lib/values"

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint

export const noRawColorRuleName = "rofd/no-raw-color"

export const noRawColorMessages = ruleMessages(noRawColorRuleName, {
  rejected: (color: string, prop: string) =>
    `Raw color "${color}" in "${prop}" is forbidden in scoped styles, use a var(--*) design token.`,
})

const ruleFunction: Rule = (primary) => (root, result) => {
  const isValid = validateOptions(result, noRawColorRuleName, {
    actual: primary,
    possible: [true],
  })
  if (!isValid) return

  if (!isScopedStyleFile(root.source?.input.file)) return

  root.walkDecls((decl) => {
    if (!isColorProperty(decl.prop)) return
    const rawColors = findRawColors(decl.value)

    for (const color of rawColors) {
      report({
        result,
        ruleName: noRawColorRuleName,
        message: noRawColorMessages.rejected(color, decl.prop),
        node: decl,
        word: decl.value,
      })
    }
  })
}

ruleFunction.ruleName = noRawColorRuleName
ruleFunction.messages = noRawColorMessages
ruleFunction.meta = {
  url: "https://github.com/iivanpopov/rofd",
}

export const noRawColorPlugin = createPlugin(noRawColorRuleName, ruleFunction)
