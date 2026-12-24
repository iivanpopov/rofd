import { expect, it } from "vite-plus/test"

import { lintRule } from "../lib/rule-tester"
import {
  noModifierClassesMessages,
  noModifierClassesPlugin,
  noModifierClassesRuleName,
} from "./no-modifier-classes"

it("Should allow semantic role classes and data-* states", async () => {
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

  expect(result.warnings).toStrictEqual([])
})

it("Should skip non-CSS-module files by default", async () => {
  const result = await lintRule({
    plugin: noModifierClassesPlugin,
    ruleName: noModifierClassesRuleName,
    codeFilename: "src/assets/styles/reset.css",
    code: ".active {}",
  })

  expect(result.warnings).toStrictEqual([])
})

it("Should ignore classes listed in ignoreClasses", async () => {
  const result = await lintRule({
    plugin: noModifierClassesPlugin,
    ruleName: noModifierClassesRuleName,
    ruleConfig: [true, { ignoreClasses: ["horizontal"] }],
    code: ".horizontal {}",
  })

  expect(result.warnings).toStrictEqual([])
})

it("Should reject size, variant, tone, state, and layout modifier classes", async () => {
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

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    noModifierClassesMessages.rejected("sm", "data-size"),
    noModifierClassesMessages.rejected("primary", "data-variant"),
    noModifierClassesMessages.rejected("danger", "data-tone"),
    noModifierClassesMessages.rejected("loading", "data-loading"),
    noModifierClassesMessages.rejected("horizontal", "data-orientation"),
  ])
})
