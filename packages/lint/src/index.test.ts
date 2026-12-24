import { expect, it } from "vite-plus/test"

import { plugin, rofd, rules } from "./index"

it("Should register every rofd/* rule emitted by rofd()", () => {
  expect(plugin.meta?.name).toBe("rofd")

  const pluginRuleIds = Object.keys(rules)
    .map((name) => `rofd/${name}`)
    .toSorted()

  const reactConfig = rofd({ react: true, tanstackRouter: true })
  const reactRofdRuleIds = Object.keys(reactConfig.rules ?? {})
    .filter((id) => id.startsWith("rofd/"))
    .toSorted()

  expect(reactRofdRuleIds).toStrictEqual(pluginRuleIds)

  const pluginRuleSet = new Set(pluginRuleIds)
  const unknownRuleIds = [rofd(), rofd({ sveltekit: true }), reactConfig]
    .flatMap((config) => Object.keys(config.rules ?? {}))
    .filter((id) => id.startsWith("rofd/") && !pluginRuleSet.has(id))

  expect(unknownRuleIds).toStrictEqual([])
})
