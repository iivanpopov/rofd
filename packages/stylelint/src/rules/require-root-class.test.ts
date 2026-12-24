import { expect, it } from "vite-plus/test"

import { lintRule } from "../lib/rule-tester"
import {
  requireRootClassMessages,
  requireRootClassPlugin,
  requireRootClassRuleName,
} from "./require-root-class"

it("Should allow CSS Modules with a .root wrapper", async () => {
  const result = await lintRule({
    plugin: requireRootClassPlugin,
    ruleName: requireRootClassRuleName,
    codeFilename: "src/common/components/button/button.module.css",
    code: ".root { display: inline-flex; }",
  })

  expect(result.warnings).toStrictEqual([])
})

it("Should allow portal compound primitives without a .root class", async () => {
  const result = await lintRule({
    plugin: requireRootClassPlugin,
    ruleName: requireRootClassRuleName,
    codeFilename: "src/common/components/dialog/dialog.module.css",
    code: ".overlay {} .viewport {} .popup {}",
  })

  expect(result.warnings).toStrictEqual([])
})

it("Should reject filename-matching wrapper class when .root is missing", async () => {
  const result = await lintRule({
    plugin: requireRootClassPlugin,
    ruleName: requireRootClassRuleName,
    codeFilename: "src/common/components/user-card/user-card.module.css",
    code: ".userCard { display: flex; } .title {}",
  })

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    requireRootClassMessages.useRoot("userCard"),
  ])
})

it("Should reject generic .container wrapper when .root is missing", async () => {
  const result = await lintRule({
    plugin: requireRootClassPlugin,
    ruleName: requireRootClassRuleName,
    codeFilename: "src/routes/(catalog)/index.module.css",
    code: ".container { display: grid; }",
  })

  expect(result.warnings.map((warning) => warning.text)).toStrictEqual([
    requireRootClassMessages.useRoot("container"),
  ])
})
