import { expect, it } from 'vite-plus/test'

import { lintRule } from '../lib/rule-tester'

import { dataAttributeStylePlugin, dataAttributeStyleRuleName } from './data-attribute-style'

it('allows kebab-case data-* attributes and presence-only booleans', async () => {
  const result = await lintRule({
    plugin: dataAttributeStylePlugin,
    ruleName: dataAttributeStyleRuleName,
    code: `
      .root {
        &[data-variant='primary'] {}
        &[data-size='md'] {}
        &[data-loading] {}
        &[data-starting-style] {}
      }
    `,
  })

  expect(result.parseErrors).toEqual([])
  expect(result.warnings).toEqual([])
})

it('rejects camelCase or snake_case data-* attributes', async () => {
  const result = await lintRule({
    plugin: dataAttributeStylePlugin,
    ruleName: dataAttributeStyleRuleName,
    code: `
      .root {
        &[data-isActive] {}
        &[data-ui_state] {}
      }
    `,
  })

  expect(result.warnings.length).toBe(2)
})

it('rejects boolean string values true/false on data-* attributes', async () => {
  const result = await lintRule({
    plugin: dataAttributeStylePlugin,
    ruleName: dataAttributeStyleRuleName,
    code: `
      .root {
        &[data-loading='true'] {}
        &[data-disabled='false'] {}
      }
    `,
  })

  expect(result.warnings.length).toBe(2)
})

it('rejects legacy data-ui-size attribute', async () => {
  const result = await lintRule({
    plugin: dataAttributeStylePlugin,
    ruleName: dataAttributeStyleRuleName,
    code: `.root[data-ui-size='sm'] {}`,
  })

  expect(result.warnings.length).toBe(1)
  expect(result.warnings[0].text).toContain('data-size')
})
