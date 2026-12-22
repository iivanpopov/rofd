import { expect, it } from 'vite-plus/test'

import { lintRule } from '../lib/rule-tester'

import { requireRootClassPlugin, requireRootClassRuleName } from './require-root-class'

it('allows CSS Modules with .root wrapper or portal compound primitives', async () => {
  const withRoot = await lintRule({
    plugin: requireRootClassPlugin,
    ruleName: requireRootClassRuleName,
    codeFilename: 'src/common/components/button/button.module.css',
    code: '.root { display: inline-flex; }',
  })
  expect(withRoot.warnings).toEqual([])

  const portalPrimitive = await lintRule({
    plugin: requireRootClassPlugin,
    ruleName: requireRootClassRuleName,
    codeFilename: 'src/common/components/dialog/dialog.module.css',
    code: '.overlay {} .viewport {} .popup {}',
  })
  expect(portalPrimitive.warnings).toEqual([])
})

it('rejects filename-matching wrapper class when .root is missing', async () => {
  const result = await lintRule({
    plugin: requireRootClassPlugin,
    ruleName: requireRootClassRuleName,
    codeFilename: 'src/common/components/user-card/user-card.module.css',
    code: '.userCard { display: flex; } .title {}',
  })

  expect(result.warnings.length).toBe(1)
  expect(result.warnings[0].text).toContain('.root')
})

it('rejects generic .page or .container wrapper when .root is missing', async () => {
  const result = await lintRule({
    plugin: requireRootClassPlugin,
    ruleName: requireRootClassRuleName,
    codeFilename: 'src/app/(catalog)/index.module.css',
    code: '.container { display: grid; }',
  })

  expect(result.warnings.length).toBe(1)
  expect(result.warnings[0].text).toContain('.root')
})
