import { expect, it } from "vite-plus/test"

import { isTanStackRouteSegment } from "./tanstack-router"

it("Should recognize TanStack Router root, splat, pathless layout, and dynamic param segments", () => {
  ;["__root", "$", "_authorized", "_auth-group", "$productId", "$id"].forEach((segment) => {
    expect(isTanStackRouteSegment(segment)).toBe(true)
  })
})

it("Should recognize TanStack Router escaped-dot and wrapped param segments", () => {
  ;["llms-full[.]txt", "docs[.]md", "{$}[.]md", "post-{$postId}", "prefix-{$}-suffix"].forEach(
    (segment) => {
      expect(isTanStackRouteSegment(segment)).toBe(true)
    },
  )
})

it("Should reject invalid TanStack Router route segments", () => {
  ;["UserCard", "snake_case", "layout.shared", "[.]txt", "docs[.]", "$123", "_BadLayout"].forEach(
    (segment) => {
      expect(isTanStackRouteSegment(segment)).toBe(false)
    },
  )
})
