import { QueryClient } from "@tanstack/react-query"
import { expect, it } from "vite-plus/test"

import {
  getAllProductsQueryOptions,
  getProductsByCategoryQueryOptions,
  searchProductsQueryOptions,
} from "#gen/api/queries"

import { invalidateCatalog } from "./catalog"

it("Should invalidate generated list, search, and affected category keys across pages", async () => {
  const client = new QueryClient()
  const query = { limit: 12, skip: 24 }
  const list = getAllProductsQueryOptions({ query })
  const search = searchProductsQueryOptions({ query: { ...query, q: "camera" } })
  const category = getProductsByCategoryQueryOptions({ path: { categoryName: "phones" }, query })
  const related = getProductsByCategoryQueryOptions({
    path: { categoryName: "phones" },
    query: { limit: 5 },
  })
  const other = getProductsByCategoryQueryOptions({ path: { categoryName: "books" }, query })

  ;[list, search, category, related, other].forEach((options) => {
    client.setQueryData(options.queryKey, { products: [] })
  })

  await invalidateCatalog(client, "phones")

  ;[list, search, category, related].forEach((options) => {
    expect(client.getQueryState(options.queryKey)?.isInvalidated).toBe(true)
  })
  expect(client.getQueryState(other.queryKey)?.isInvalidated).toBe(false)
})

it("Should invalidate only list and search keys when category is omitted", async () => {
  const client = new QueryClient()
  const query = { limit: 12, skip: 0 }
  const list = getAllProductsQueryOptions({ query })
  const search = searchProductsQueryOptions({ query: { ...query, q: "camera" } })
  const category = getProductsByCategoryQueryOptions({ path: { categoryName: "phones" }, query })

  ;[list, search, category].forEach((options) => {
    client.setQueryData(options.queryKey, { products: [] })
  })

  await invalidateCatalog(client)

  ;[list, search].forEach((options) => {
    expect(client.getQueryState(options.queryKey)?.isInvalidated).toBe(true)
  })
  expect(client.getQueryState(category.queryKey)?.isInvalidated).toBe(false)
})
