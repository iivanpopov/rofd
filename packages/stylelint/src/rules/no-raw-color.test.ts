import { expect, it } from "vite-plus/test"

import { lintRule } from "../lib/rule-tester"
import { noRawColorMessages, noRawColorPlugin, noRawColorRuleName } from "./no-raw-color"

it("Should allow var(--*) tokens and CSS color keywords in CSS Modules", async () => {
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

  expect(result.warnings).toStrictEqual([])
})

it("Should skip non-CSS-module token files", async () => {
  const result = await lintRule({
    plugin: noRawColorPlugin,
    ruleName: noRawColorRuleName,
    codeFilename: "src/assets/styles/tokens.css",
    code: ":root { --color-bg: #f6f7f9; color: #111; }",
  })

  expect(result.warnings).toStrictEqual([])
})

it("Should reject hex, rgb(), and named colors in CSS Modules", async () => {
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

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    noRawColorMessages.rejected("#111827", "color"),
    noRawColorMessages.rejected("rgb()", "background"),
    noRawColorMessages.rejected("red", "border"),
  ])
})
