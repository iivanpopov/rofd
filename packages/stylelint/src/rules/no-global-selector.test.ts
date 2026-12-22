import { expect, it } from 'vite-plus/test'

import { lintRule } from '../lib/rule-tester'

import { noGlobalSelectorPlugin, noGlobalSelectorRuleName } from './no-global-selector'

it('allows local selectors in CSS Modules', async () => {
  const result = await lintRule({
    plugin: noGlobalSelectorPlugin,
    ruleName: noGlobalSelectorRuleName,
    code: `
      .root {
        .title {}
      }
    `,
  })

  expect(result.warnings).toEqual([])
})

it('rejects :global selectors in CSS Modules', async () => {
  const result = await lintRule({
    plugin: noGlobalSelectorPlugin,
    ruleName: noGlobalSelectorRuleName,
    code: `
      .root :global(.thirdParty) {
        color: var(--color-text);
      }
    `,
  })

  expect(result.warnings.length).toBe(1)
})
