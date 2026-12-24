import { expect, it } from "vite-plus/test"

import { parseRofdPath } from "./paths"
import {
  isKitRouteOption,
  isKitRouteSegment,
  isKitRouteTestImport,
  kitSourceBasename,
} from "./sveltekit"

it("Should recognize SvelteKit route segments and files", () => {
  ;[
    "+page.svelte",
    "+layout@root.svelte",
    "+error.svelte",
    "+page.ts",
    "+page.server.ts",
    "+page.server.test.ts",
    "+server.ts",
  ].forEach((file) => {
    expect(isKitRouteSegment(file, true)).toBe(true)
  })

  ;["+wrong.ts", "page.svelte", "+page.tsx"].forEach((file) => {
    expect(isKitRouteSegment(file, true)).toBe(false)
  })

  ;["devices", "[deviceId=integer]", "[[lang]]", "[...path]", "feed.xml", "a[x+2e]b"].forEach(
    (segment) => {
      expect(isKitRouteSegment(segment, false)).toBe(true)
    },
  )

  ;["$deviceId", "BadGroup", "user_profile"].forEach((segment) => {
    expect(isKitRouteSegment(segment, false)).toBe(false)
  })
})

it("Should extract basename from SvelteKit suffixed modules", () => {
  const cases: Array<[string, string | undefined]> = [
    ["device.svelte.ts", "device"],
    ["session.server.ts", "session"],
    ["client-init.client.ts", "client-init"],
    ["profile.remote.ts", "profile"],
    ["device.test.svelte.ts", "device"],
    ["device.svelte.test.ts", "device"],
    ["userState.svelte.ts", undefined],
    ["plain.ts", undefined],
  ]

  cases.forEach(([file, expected]) => {
    expect(kitSourceBasename(file)).toBe(expected)
  })
})

it("Should allow route options only in matching SvelteKit route modules", () => {
  const layout = parseRofdPath("/repo/src/routes/+layout.ts")!
  const pageServer = parseRofdPath("/repo/src/routes/+page.server.ts")!
  const layoutServer = parseRofdPath("/repo/src/routes/+layout.server.ts")!
  const serverEndpoint = parseRofdPath("/repo/src/routes/feed.xml/+server.ts")!
  const internalLib = parseRofdPath("/repo/src/routes/_/lib/device.svelte.ts")!

  expect(isKitRouteOption(layout, "ssr")).toBe(true)
  expect(isKitRouteOption(layout, "csr")).toBe(true)
  expect(isKitRouteOption(layout, "actions")).toBe(false)

  expect(isKitRouteOption(pageServer, "actions")).toBe(true)
  expect(isKitRouteOption(layoutServer, "actions")).toBe(false)

  expect(isKitRouteOption(serverEndpoint, "prerender")).toBe(true)
  expect(isKitRouteOption(serverEndpoint, "trailingSlash")).toBe(true)
  expect(isKitRouteOption(serverEndpoint, "config")).toBe(true)
  expect(isKitRouteOption(serverEndpoint, "ssr")).toBe(false)
  expect(isKitRouteOption(serverEndpoint, "csr")).toBe(false)

  expect(isKitRouteOption(internalLib, "config")).toBe(false)
})

it("Should match colocated SvelteKit route test imports only for the tested route module", () => {
  expect(isKitRouteTestImport("+page.server.test.ts", "./+page.server")).toBe(true)
  expect(isKitRouteTestImport("+page.server.test.ts", "./+page.server.ts")).toBe(true)
  expect(isKitRouteTestImport("+page.server.spec.ts", "./+page.server.js")).toBe(true)
  expect(isKitRouteTestImport("+page.server.test.ts", "./+layout.ts")).toBe(false)
  expect(isKitRouteTestImport("device.test.ts", "./device.ts")).toBe(false)
})
