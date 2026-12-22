import type { Rule as PostcssRule } from 'postcss'
import type { Rule } from 'stylelint'

import stylelint from 'stylelint'

import {
  extractClassTokens,
  fileBaseNameToCamelCase,
  isCssModuleFile,
  isTopLevelRule,
} from '../lib/selectors'

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint

const PRIMITIVE_PORTAL_PARTS = new Set(['overlay', 'viewport', 'popup', 'trigger', 'positioner'])

const GENERIC_ROOT_SYNONYMS = new Set(['page', 'container'])

export const requireRootClassRuleName = 'rofd/require-root-class'

export const requireRootClassMessages = ruleMessages(requireRootClassRuleName, {
  useRoot: (className: string) =>
    `Name the top-level wrapper class ".root" instead of ".${className}".`,
})

const ruleFunction: Rule = (primary) => {
  return (root, result) => {
    const isValid = validateOptions(result, requireRootClassRuleName, {
      actual: primary,
      possible: [true],
    })
    if (!isValid) return

    const filePath = root.source?.input.file
    if (!isCssModuleFile(filePath)) return

    const topLevelClasses = new Map<string, PostcssRule>()

    root.walkRules((ruleNode) => {
      if (!isTopLevelRule(ruleNode)) return
      const tokens = extractClassTokens(ruleNode.selector)
      for (const token of tokens) {
        if (token.isInsideGlobal) continue
        if (!topLevelClasses.has(token.name)) {
          topLevelClasses.set(token.name, ruleNode)
        }
      }
    })

    if (topLevelClasses.size === 0 || topLevelClasses.has('root')) return

    for (const part of PRIMITIVE_PORTAL_PARTS) {
      if (topLevelClasses.has(part)) return
    }

    const fileClass = fileBaseNameToCamelCase(filePath)
    if (fileClass && topLevelClasses.has(fileClass)) {
      const node = topLevelClasses.get(fileClass)!
      report({
        result,
        ruleName: requireRootClassRuleName,
        message: requireRootClassMessages.useRoot(fileClass),
        node,
        word: `.${fileClass}`,
      })
      return
    }

    for (const synonym of GENERIC_ROOT_SYNONYMS) {
      if (topLevelClasses.has(synonym)) {
        const node = topLevelClasses.get(synonym)!
        report({
          result,
          ruleName: requireRootClassRuleName,
          message: requireRootClassMessages.useRoot(synonym),
          node,
          word: `.${synonym}`,
        })
        return
      }
    }
  }
}

ruleFunction.ruleName = requireRootClassRuleName
ruleFunction.messages = requireRootClassMessages
ruleFunction.meta = {
  url: 'https://github.com/iivanpopov/rofd',
}

export const requireRootClassPlugin = createPlugin(requireRootClassRuleName, ruleFunction)
