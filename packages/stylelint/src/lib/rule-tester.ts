import type { Plugin, Warning } from 'stylelint'

import stylelint from 'stylelint'

export interface LintRuleOptions {
  plugin: Plugin
  ruleName: string
  ruleConfig?: unknown
  code: string
  codeFilename?: string
}

export interface LintRuleResult {
  warnings: Warning[]
  parseErrors: unknown[]
}

export const lintRule = async ({
  plugin,
  ruleName,
  ruleConfig = true,
  code,
  codeFilename = 'src/common/components/button/button.module.css',
}: LintRuleOptions): Promise<LintRuleResult> => {
  const result = await stylelint.lint({
    code,
    codeFilename,
    config: {
      plugins: [plugin],
      rules: {
        [ruleName]: ruleConfig,
      },
    },
  })

  const first = result.results[0]
  return {
    warnings: first?.warnings ?? [],
    parseErrors: first?.parseErrors ?? [],
  }
}
