import { expect, it } from "vite-plus/test"

import { lintRule } from "../lib/rule-tester"
import {
  dataAttributeStyleMessages,
  dataAttributeStylePlugin,
  dataAttributeStyleRuleName,
} from "./data-attribute-style"

it("Should allow kebab-case data-* attributes and presence-only booleans", async () => {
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

  expect(result.warnings).toStrictEqual([])
})

it("Should ignore data-* attributes inside Svelte :global selectors and blocks", async () => {
  const result = await lintRule({
    plugin: dataAttributeStylePlugin,
    ruleName: dataAttributeStyleRuleName,
    codeFilename: "src/routes/_/components/card.svelte",
    code: `
      .root :global([data-loading='true']) {}
      .root :global {
        [data-isActive] {}
      }
    `,
  })

  expect(result.warnings).toStrictEqual([])
})

it("Should reject camelCase and snake_case data-* attributes", async () => {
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

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    dataAttributeStyleMessages.invalidCase("data-isActive"),
    dataAttributeStyleMessages.invalidCase("data-ui_state"),
  ])
})

it("Should reject boolean string values on data-* attributes", async () => {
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

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    dataAttributeStyleMessages.noBooleanValue("[data-loading='true']", "data-loading"),
    dataAttributeStyleMessages.noBooleanValue("[data-disabled='false']", "data-disabled"),
  ])
})

it("Should reject legacy data-ui-size attribute", async () => {
  const result = await lintRule({
    plugin: dataAttributeStylePlugin,
    ruleName: dataAttributeStyleRuleName,
    code: `.root[data-ui-size='sm'] {}`,
  })

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    dataAttributeStyleMessages.legacyUiSize(),
  ])
})
