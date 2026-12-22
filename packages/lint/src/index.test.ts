import { expect, it } from "vite-plus/test"

import plugin, {
  architectureRules,
  presets,
  reactRules,
  recommendedRules,
  rules,
  tsRules,
} from "./index"

it("plugin registers every rofd/* rule declared in recommendedRules preset", () => {
  expect(plugin.meta?.name).toBe("rofd")

  const pluginRuleIds = Object.keys(rules)
    .map((name) => `rofd/${name}`)
    .sort()
  const presetRofdRuleIds = Object.keys(recommendedRules)
    .filter((id) => id.startsWith("rofd/"))
    .sort()

  expect(presetRofdRuleIds).toEqual(pluginRuleIds)
})

it("presets partition all rules cleanly into architecture, ts, and react without overlap", () => {
  const archKeys = Object.keys(architectureRules)
  const tsKeys = Object.keys(tsRules)
  const reactKeys = Object.keys(reactRules)

  const combined = [...archKeys, ...tsKeys, ...reactKeys]
  expect(new Set(combined).size).toBe(combined.length)
  expect(combined.length).toBe(Object.keys(presets.recommended).length)
})

it("keeps export style optional for architecture-only users", () => {
  expect(architectureRules).not.toHaveProperty("rofd/no-default-export")
  expect(tsRules["rofd/no-default-export"]).toBe("error")
  expect(recommendedRules["rofd/no-default-export"]).toBe("error")
})

it("separates constant placement from naming", () => {
  expect(architectureRules["rofd/constant-placement"]).toBe("error")
  expect(tsRules["rofd/constant-naming"]).toBe("error")
})
