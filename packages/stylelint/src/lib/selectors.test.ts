import postcss from 'postcss'
import { expect, it } from 'vite-plus/test'

import {
  extractAttributeTokens,
  extractClassTokens,
  extractGlobalPseudos,
  fileBaseNameToCamelCase,
  isCssModuleFile,
  isTopLevelRule,
} from './selectors'

it('isCssModuleFile detects CSS module extensions only', () => {
  expect(isCssModuleFile('src/common/components/button/button.module.css')).toBe(true)
  expect(isCssModuleFile('src/common/components/button/button.module.scss')).toBe(true)
  expect(isCssModuleFile('src/assets/styles/tokens.css')).toBe(false)
  expect(isCssModuleFile(undefined)).toBe(false)
})

it('extractClassTokens extracts class names and tracks :global context', () => {
  const tokens = extractClassTokens('.root > .header :global(.thirdParty)')
  expect(tokens.map((token) => ({ name: token.name, global: token.isInsideGlobal }))).toEqual([
    { name: 'root', global: false },
    { name: 'header', global: false },
    { name: 'thirdParty', global: true },
  ])
})

it('extractAttributeTokens parses presence and valued attribute selectors', () => {
  const tokens = extractAttributeTokens('&[data-loading][data-variant="primary"]')
  expect(tokens.map((token) => ({ name: token.name, value: token.value }))).toEqual([
    { name: 'data-loading', value: null },
    { name: 'data-variant', value: 'primary' },
  ])
})

it('extractGlobalPseudos finds :global selectors', () => {
  const tokens = extractGlobalPseudos('.root :global(.external) {}')
  expect(tokens.length).toBe(1)
  expect(tokens[0].value).toContain(':global')
})

it('isTopLevelRule distinguishes top-level rules from nested and keyframe rules', () => {
  const root = postcss.parse(`
    .root {
      .nested {}
    }
    @media (min-width: 768px) {
      .responsive {}
    }
    @keyframes spin {
      from { opacity: 0; }
    }
  `)

  const results: Record<string, boolean> = {}
  root.walkRules((rule) => {
    results[rule.selector] = isTopLevelRule(rule)
  })

  expect(results['.root']).toBe(true)
  expect(results['.nested']).toBe(false)
  expect(results['.responsive']).toBe(true)
  expect(results.from).toBe(false)
})

it('fileBaseNameToCamelCase converts kebab-case module filenames to camelCase', () => {
  expect(
    fileBaseNameToCamelCase('/repo/src/common/components/user-card/user-card.module.css'),
  ).toBe('userCard')
  expect(fileBaseNameToCamelCase('/repo/src/app/(catalog)/index.module.css')).toBeNull()
})
