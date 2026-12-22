import type { Rule } from 'stylelint'

import stylelint from 'stylelint'

import { extractClassTokens, isCssModuleFile } from '../lib/selectors'

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint

const CANONICAL_REPLACEMENTS: Record<string, string> = {
  page: '.root',
  hint: '.caption',
  note: '.caption',
  helperText: '.caption',
  passwordHint: '.caption',
  emptyText: '.empty',
  emptyState: '.empty',
  row: '.item',
  entry: '.item',
  tile: '.item',
  buttons: '.actions',
  controls: '.actions',
  buttonGroup: '.actions',
  swipeHandle: '.handle',
  feedback: '.notice (with data-tone)',
  banner: '.notice (with data-tone)',
  alert: '.notice (with data-tone)',
  statusError: '.notice (with data-tone="error")',
  dialogNote: '.notice (with data-tone)',
  actionIcon: '.icon',
  optionIcon: '.icon',
  tabIcon: '.icon',
  buttonIcon: '.icon',
  previewMedia: '.media',
}

interface CanonicalClassNamesSecondaryOptions {
  ignoreClasses?: string[]
  onlyCssModules?: boolean
}

export const canonicalClassNamesRuleName = 'rofd/canonical-class-names'

export const canonicalClassNamesMessages = ruleMessages(canonicalClassNamesRuleName, {
  rejected: (className: string, canonical: string) =>
    `Prefer canonical class "${canonical}" instead of ".${className}".`,
})

const ruleFunction: Rule<boolean, CanonicalClassNamesSecondaryOptions> = (
  primary,
  secondaryOptions,
) => {
  return (root, result) => {
    const isValid = validateOptions(
      result,
      canonicalClassNamesRuleName,
      { actual: primary, possible: [true] },
      {
        actual: secondaryOptions,
        possible: {
          ignoreClasses: [(value: unknown) => typeof value === 'string'],
          onlyCssModules: [(value: unknown) => typeof value === 'boolean'],
        },
        optional: true,
      },
    )
    if (!isValid) return

    const onlyCssModules = secondaryOptions?.onlyCssModules ?? true
    if (onlyCssModules && !isCssModuleFile(root.source?.input.file)) return

    const ignored = new Set(secondaryOptions?.ignoreClasses ?? [])

    root.walkRules((ruleNode) => {
      const classes = extractClassTokens(ruleNode.selector)
      for (const token of classes) {
        if (token.isInsideGlobal || ignored.has(token.name)) continue
        const canonical = CANONICAL_REPLACEMENTS[token.name]
        if (!canonical) continue

        report({
          result,
          ruleName: canonicalClassNamesRuleName,
          message: canonicalClassNamesMessages.rejected(token.name, canonical),
          node: ruleNode,
          word: `.${token.name}`,
        })
      }
    })
  }
}

ruleFunction.ruleName = canonicalClassNamesRuleName
ruleFunction.messages = canonicalClassNamesMessages
ruleFunction.meta = {
  url: 'https://github.com/iivanpopov/rofd',
}

export const canonicalClassNamesPlugin = createPlugin(canonicalClassNamesRuleName, ruleFunction)
