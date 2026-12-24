import { parse } from "postcss"
import { expect, it } from "vite-plus/test"

import {
  extractAttributeTokens,
  extractClassTokens,
  extractGlobalPseudos,
  fileBaseNameToCamelCase,
  isCssModuleFile,
  isInsideGlobalBlock,
  isScopedStyleFile,
  isTopLevelRule,
} from "./selectors"

it("Should detect CSS module file extensions only", () => {
  expect(isCssModuleFile("src/common/components/button/button.module.css")).toBe(true)
  expect(isCssModuleFile("src/common/components/button/button.module.scss")).toBe(true)
  expect(isCssModuleFile("src/assets/styles/tokens.css")).toBe(false)
  expect(isCssModuleFile()).toBe(false)
})

it("Should detect scoped style files for CSS Modules and Svelte components", () => {
  expect(isScopedStyleFile("src/common/components/button/button.module.css")).toBe(true)
  expect(isScopedStyleFile("src/routes/_/components/device-card.svelte")).toBe(true)
  expect(isScopedStyleFile("src/assets/styles/tokens.css")).toBe(false)
  expect(isScopedStyleFile()).toBe(false)
})

it("Should extract class names and track :global context", () => {
  const tokens = extractClassTokens(".root > .header :global(.thirdParty)")
  expect(tokens.map((token) => ({ name: token.name, global: token.isInsideGlobal }))).toStrictEqual(
    [
      { name: "root", global: false },
      { name: "header", global: false },
      { name: "thirdParty", global: true },
    ],
  )
})

it("Should parse presence and valued attribute selectors", () => {
  const tokens = extractAttributeTokens('&[data-loading][data-variant="primary"]')
  expect(tokens.map((token) => ({ name: token.name, value: token.value }))).toStrictEqual([
    { name: "data-loading", value: null },
    { name: "data-variant", value: "primary" },
  ])
})

it("Should mark classes and attributes after bare :global as global until comma boundary", () => {
  const selector = ".root :global .active[data-active='true'], .selected[data-state='on']"

  expect(
    extractClassTokens(selector).map((token) => ({
      name: token.name,
      global: token.isInsideGlobal,
    })),
  ).toStrictEqual([
    { name: "root", global: false },
    { name: "active", global: true },
    { name: "selected", global: false },
  ])

  expect(
    extractAttributeTokens(selector).map((token) => ({
      name: token.name,
      global: token.isInsideGlobal,
    })),
  ).toStrictEqual([
    { name: "data-active", global: true },
    { name: "data-state", global: false },
  ])
})

it("Should extract :global pseudo selectors", () => {
  const tokens = extractGlobalPseudos(".root :global(.external) {}")
  expect(tokens.map((token) => token.value)).toStrictEqual([":global(.external)"])
})

it("Should distinguish top-level rules from nested and keyframe rules", () => {
  const root = parse(`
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

  expect(results).toStrictEqual({
    ".root": true,
    ".nested": false,
    ".responsive": true,
    from: false,
  })
})

it("Should detect rules nested inside Svelte :global blocks", () => {
  const root = parse(`
    .root {
      :global {
        .active {}
      }
      .local {}
    }
  `)

  const results: Record<string, boolean> = {}
  root.walkRules((rule) => {
    results[rule.selector] = isInsideGlobalBlock(rule)
  })

  expect(results).toStrictEqual({
    ".root": false,
    ":global": false,
    ".active": true,
    ".local": false,
  })
})

it("Should convert kebab-case module filenames to camelCase", () => {
  expect(
    fileBaseNameToCamelCase("/repo/src/common/components/user-card/user-card.module.css"),
  ).toBe("userCard")
  expect(fileBaseNameToCamelCase("/repo/src/routes/(catalog)/index.module.css")).toBeNull()
})
