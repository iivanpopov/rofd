import { expect, it } from 'vite-plus/test'

import { lintRule } from '../lib/rule-tester'

import { noRawColorPlugin, noRawColorRuleName } from './no-raw-color'

it('allows var(--*) tokens and CSS color keywords in CSS Modules', async () => {
  const result = await lintRule({
    plugin: noRawColorPlugin,
    ruleName: noRawColorRuleName,
    code: `
      .root {
        color: var(--color-text);
        background: transparent;
        border: 1px solid var(--color-border);
        fill: currentColor;
      }
    `,
  })

  expect(result.warnings).toEqual([])
})

it('rejects hex, rgb(), and named colors in CSS Modules', async () => {
  const result = await lintRule({
    plugin: noRawColorPlugin,
    ruleName: noRawColorRuleName,
    code: `
      .root {
        color: #111827;
        background: rgb(15 23 42 / 0.45);
        border: 1px solid red;
      }
    `,
  })

  expect(result.warnings.length).toBe(3)
})

it('skips non-CSS-module token files', async () => {
  const result = await lintRule({
    plugin: noRawColorPlugin,
    ruleName: noRawColorRuleName,
    codeFilename: 'src/assets/styles/tokens.css',
    code: ':root { --color-bg: #f6f7f9; color: #111; }',
  })

  expect(result.warnings).toEqual([])
})
