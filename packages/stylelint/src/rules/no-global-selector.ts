import type { Rule } from 'stylelint'

import stylelint from 'stylelint'

import { extractGlobalPseudos, isCssModuleFile } from '../lib/selectors'

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint

export const noGlobalSelectorRuleName = 'rofd/no-global-selector'

export const noGlobalSelectorMessages = ruleMessages(noGlobalSelectorRuleName, {
  rejected: () =>
    'Avoid ":global" selectors in CSS Modules; keep styles locally scoped (disable explicitly only for forced third-party integration).',
})

const ruleFunction: Rule = (primary) => {
  return (root, result) => {
    const isValid = validateOptions(result, noGlobalSelectorRuleName, {
      actual: primary,
      possible: [true],
    })
    if (!isValid) return

    if (!isCssModuleFile(root.source?.input.file)) return

    root.walkRules((ruleNode) => {
      const globals = extractGlobalPseudos(ruleNode.selector)
      for (const token of globals) {
        report({
          result,
          ruleName: noGlobalSelectorRuleName,
          message: noGlobalSelectorMessages.rejected(),
          node: ruleNode,
          word: token.value,
        })
      }
    })
  }
}

ruleFunction.ruleName = noGlobalSelectorRuleName
ruleFunction.messages = noGlobalSelectorMessages
ruleFunction.meta = {
  url: 'https://github.com/iivanpopov/rofd',
}

export const noGlobalSelectorPlugin = createPlugin(noGlobalSelectorRuleName, ruleFunction)
