import { expect, it } from 'vite-plus/test'

import { lintRule } from '../lib/rule-tester'

import { canonicalClassNamesPlugin, canonicalClassNamesRuleName } from './canonical-class-names'

it('allows canonical ROFD class names', async () => {
  const result = await lintRule({
    plugin: canonicalClassNamesPlugin,
    ruleName: canonicalClassNamesRuleName,
    code: `
      .root {}
      .caption {}
      .empty {}
      .item {}
      .actions {}
      .notice {}
      .icon {}
    `,
  })

  expect(result.warnings).toEqual([])
})

it('rejects drift synonyms and suggests canonical replacements', async () => {
  const result = await lintRule({
    plugin: canonicalClassNamesPlugin,
    ruleName: canonicalClassNamesRuleName,
    code: `
      .page {}
      .hint {}
      .row {}
      .buttons {}
      .feedback {}
      .actionIcon {}
    `,
  })

  expect(result.warnings.length).toBe(6)
  expect(result.warnings[0].text).toContain('.root')
  expect(result.warnings[1].text).toContain('.caption')
  expect(result.warnings[2].text).toContain('.item')
  expect(result.warnings[3].text).toContain('.actions')
  expect(result.warnings[4].text).toContain('.notice')
  expect(result.warnings[5].text).toContain('.icon')
})
