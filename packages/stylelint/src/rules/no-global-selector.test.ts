import { expect, it } from "vite-plus/test"

import { lintRule } from "../lib/rule-tester"
import {
  noGlobalSelectorMessages,
  noGlobalSelectorPlugin,
  noGlobalSelectorRuleName,
} from "./no-global-selector"

it("Should allow local selectors in CSS Modules", async () => {
  const result = await lintRule({
    plugin: noGlobalSelectorPlugin,
    ruleName: noGlobalSelectorRuleName,
    code: `
      .root {
        .title {}
      }
    `,
  })

  expect(result.warnings).toStrictEqual([])
})

it("Should allow :global selectors in Svelte files", async () => {
  const result = await lintRule({
    plugin: noGlobalSelectorPlugin,
    ruleName: noGlobalSelectorRuleName,
    codeFilename: "src/routes/_/components/card.svelte",
    code: `
      .root :global(.external) {
        color: var(--color-text);
      }
    `,
  })

  expect(result.warnings).toStrictEqual([])
})

it("Should reject :global selectors in CSS Modules", async () => {
  const result = await lintRule({
    plugin: noGlobalSelectorPlugin,
    ruleName: noGlobalSelectorRuleName,
    code: `
      .root :global(.thirdParty) {
        color: var(--color-text);
      }
    `,
  })

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    noGlobalSelectorMessages.rejected(),
  ])
})
