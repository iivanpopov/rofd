import { expect, it } from "vite-plus/test"

import { lintRule } from "../lib/rule-tester"
import {
  canonicalClassNamesMessages,
  canonicalClassNamesPlugin,
  canonicalClassNamesRuleName,
} from "./canonical-class-names"

it("Should allow canonical ROFD class names", async () => {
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

  expect(result.warnings).toStrictEqual([])
})

it("Should ignore classes listed in ignoreClasses", async () => {
  const result = await lintRule({
    plugin: canonicalClassNamesPlugin,
    ruleName: canonicalClassNamesRuleName,
    ruleConfig: [true, { ignoreClasses: ["hint"] }],
    code: ".hint {}",
  })

  expect(result.warnings).toStrictEqual([])
})

it("Should reject non-camelCase class names in Svelte components", async () => {
  const result = await lintRule({
    plugin: canonicalClassNamesPlugin,
    ruleName: canonicalClassNamesRuleName,
    codeFilename: "src/routes/_/components/device-card.svelte",
    code: ".device-card {} .root_item {}",
  })

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    canonicalClassNamesMessages.invalidCase("device-card"),
    canonicalClassNamesMessages.invalidCase("root_item"),
  ])
})

it("Should reject drift synonyms and suggest canonical replacements", async () => {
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

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    canonicalClassNamesMessages.rejected("page", ".root"),
    canonicalClassNamesMessages.rejected("hint", ".caption"),
    canonicalClassNamesMessages.rejected("row", ".item"),
    canonicalClassNamesMessages.rejected("buttons", ".actions"),
    canonicalClassNamesMessages.rejected("feedback", ".notice (with data-tone)"),
    canonicalClassNamesMessages.rejected("actionIcon", ".icon"),
  ])
})
