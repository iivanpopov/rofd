import { expect, it } from "vite-plus/test"

import { plugin, rofd, rules } from "./index"

it("Should register every rofd/* rule emitted by rofd()", () => {
  expect(plugin.meta?.name).toBe("rofd")

  const pluginRuleIds = Object.keys(rules)
    .map((name) => `rofd/${name}`)
    .toSorted()

  const configs = [rofd(), rofd({ sveltekit: true }), rofd({ react: true, tanstackRouter: true })]
  const configured = new Set(configs.flatMap((config) => Object.keys(config.rules ?? {})))
  expect([...configured].toSorted()).toStrictEqual(pluginRuleIds)
})
