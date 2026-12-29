import { expect, it } from "vite-plus/test"

import { rofd } from "./config"

it("Should emit only rofd/* rules without overriding native Oxlint plugins", () => {
  ;[rofd(), rofd({ sveltekit: true }), rofd({ react: true, tanstackRouter: true })].forEach(
    (config) => {
      expect(config.plugins).toBeUndefined()
      const nonRofdRules = Object.keys(config.rules ?? {}).filter((id) => !id.startsWith("rofd/"))
      expect(nonRofdRules).toStrictEqual([])
    },
  )
})

it("Should scope generated rules into an override when files is provided", () => {
  const config = rofd({
    files: ["apps/web/src/**/*.{ts,svelte}"],
    sveltekit: true,
    rules: { "rofd/only-why-comments": "off" },
  })

  expect(config.rules).toBeUndefined()
  expect(config.ignorePatterns).toStrictEqual([".svelte-kit/**"])
  expect(config.overrides).toHaveLength(1)
  expect(config.overrides?.[0].files).toStrictEqual(["apps/web/src/**/*.{ts,svelte}"])
  expect(config.overrides?.[0].rules?.["rofd/filename-case"]).toStrictEqual(["error", "sveltekit"])
  expect(config.overrides?.[0].rules?.["rofd/only-why-comments"]).toBe("off")
})

it("Should reject combining sveltekit with react or tanstackRouter", () => {
  expect(() => rofd({ sveltekit: true, react: true })).toThrow(/sveltekit/)
  expect(() => rofd({ sveltekit: true, tanstackRouter: true })).toThrow(/sveltekit/)
})

it("Should enable Svelte script rules only for SvelteKit and respect overrides", () => {
  const kit = rofd({ sveltekit: true })
  for (const rule of ["rofd/svelte-props-type", "rofd/svelte-script-order"]) {
    expect(kit.rules?.[rule]).toBe("error")
    expect(rofd().rules?.[rule]).toBeUndefined()
    expect(rofd({ react: true }).rules?.[rule]).toBeUndefined()
    expect(rofd({ sveltekit: true, rules: { [rule]: "off" } }).rules?.[rule]).toBe("off")
  }
})
