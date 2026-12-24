import type { Rule } from "stylelint"
import stylelint from "stylelint"

import {
  extractClassTokens,
  isInsideGlobalBlock,
  isScopedStyleFile,
  isCssModuleFile,
} from "../lib/selectors"

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint

const MODIFIER_GUIDANCE: Record<string, string> = {
  xs: "data-size",
  sm: "data-size",
  md: "data-size",
  lg: "data-size",
  xl: "data-size",
  compact: "data-size",

  primary: "data-variant",
  secondary: "data-variant",
  ghost: "data-variant",
  outline: "data-variant",
  contain: "data-variant",
  light: "data-variant",
  dark: "data-variant",

  danger: "data-tone",
  success: "data-tone",
  warning: "data-tone",
  info: "data-tone",

  disabled: "data-disabled",
  active: "data-active",
  selected: "data-selected",
  loading: "data-loading",
  invalid: "data-invalid",
  open: "data-open",
  closed: "data-closed",
  checked: "data-checked",
  focused: "data-focused",
  hidden: "data-hidden",
  visible: "data-visible",
  current: "data-current",

  horizontal: "data-orientation",
  vertical: "data-orientation",
  centered: "data-align",

  top: "data-side",
  bottom: "data-side",
  left: "data-side",
  right: "data-side",
  inlineStart: "data-side",
  inlineEnd: "data-side",
}

interface NoModifierClassesSecondaryOptions {
  ignoreClasses?: string[]
  onlyCssModules?: boolean
}

export const noModifierClassesRuleName = "rofd/no-modifier-classes"

export const noModifierClassesMessages = ruleMessages(noModifierClassesRuleName, {
  rejected: (className: string, replacement: string) =>
    `Modifier class ".${className}" is forbidden; express states and variants with "${replacement}".`,
})

const ruleFunction: Rule<boolean, NoModifierClassesSecondaryOptions> =
  (primary, secondaryOptions) => (root, result) => {
    const isValid = validateOptions(
      result,
      noModifierClassesRuleName,
      { actual: primary, possible: [true] },
      {
        actual: secondaryOptions,
        possible: {
          ignoreClasses: [(value: unknown) => typeof value === "string"],
          onlyCssModules: [(value: unknown) => typeof value === "boolean"],
        },
        optional: true,
      },
    )
    if (!isValid) return

    const file = root.source?.input.file
    if (secondaryOptions?.onlyCssModules === true && !isCssModuleFile(file)) return
    if (secondaryOptions?.onlyCssModules === undefined && !isScopedStyleFile(file)) return

    const ignored = new Set(secondaryOptions?.ignoreClasses)

    root.walkRules((ruleNode) => {
      if (isInsideGlobalBlock(ruleNode)) return
      const classes = extractClassTokens(ruleNode.selector)
      for (const token of classes) {
        if (token.isInsideGlobal || ignored.has(token.name)) continue
        const replacement = MODIFIER_GUIDANCE[token.name]
        if (!replacement) continue

        report({
          result,
          ruleName: noModifierClassesRuleName,
          message: noModifierClassesMessages.rejected(token.name, replacement),
          node: ruleNode,
          word: `.${token.name}`,
        })
      }
    })
  }

ruleFunction.ruleName = noModifierClassesRuleName
ruleFunction.messages = noModifierClassesMessages
ruleFunction.meta = {
  url: "https://github.com/iivanpopov/rofd",
}

export const noModifierClassesPlugin = createPlugin(noModifierClassesRuleName, ruleFunction)
