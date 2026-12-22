import { expect, it } from 'vite-plus/test'

import { lintRule } from '../lib/rule-tester'

import { noModifierClassesPlugin, noModifierClassesRuleName } from './no-modifier-classes'

it('allows semantic role classes and data-* states', async () => {
  const result = await lintRule({
    plugin: noModifierClassesPlugin,
    ruleName: noModifierClassesRuleName,
    code: `
      .root {
        &[data-size='sm'] {}
        &[data-variant='primary'] {}
        &[data-loading] {}
      }
      .title {}
      .actions {}
    `,
  })

  expect(result.warnings).toEqual([])
})

it('rejects size, variant, tone, state, and layout modifier classes', async () => {
  const result = await lintRule({
    plugin: noModifierClassesPlugin,
    ruleName: noModifierClassesRuleName,
    code: `
      .sm {}
      .primary {}
      .danger {}
      .loading {}
      .horizontal {}
    `,
  })

  expect(result.warnings.length).toBe(5)
  expect(result.warnings[0].text).toContain('data-size')
  expect(result.warnings[1].text).toContain('data-variant')
  expect(result.warnings[2].text).toContain('data-tone')
  expect(result.warnings[3].text).toContain('data-loading')
  expect(result.warnings[4].text).toContain('data-orientation')
})

it('skips non-CSS-module files by default and respects ignoreClasses', async () => {
  const nonModule = await lintRule({
    plugin: noModifierClassesPlugin,
    ruleName: noModifierClassesRuleName,
    codeFilename: 'src/assets/styles/reset.css',
    code: '.active {}',
  })
  expect(nonModule.warnings).toEqual([])

  const ignored = await lintRule({
    plugin: noModifierClassesPlugin,
    ruleName: noModifierClassesRuleName,
    ruleConfig: [true, { ignoreClasses: ['horizontal'] }],
    code: '.horizontal {}',
  })
  expect(ignored.warnings).toEqual([])
})
