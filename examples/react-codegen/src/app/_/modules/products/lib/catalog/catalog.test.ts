import { QueryClient } from "@tanstack/react-query"
import { expect, it } from "vite-plus/test"

import {
  getAllProductsQueryOptions,
  getProductsByCategoryQueryOptions,
  searchProductsQueryOptions,
} from "#gen/api/queries"

import { invalidateCatalog } from "./catalog"

it("invalidates generated list, search and affected category keys across pages", async () => {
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

  for (const options of [list, search, category, related, other]) {
    client.setQueryData(options.queryKey, { products: [] })
  }

  await invalidateCatalog(client, "phones")

  for (const options of [list, search, category, related]) {
    expect(client.getQueryState(options.queryKey)?.isInvalidated).toBe(true)
  }
  expect(client.getQueryState(other.queryKey)?.isInvalidated).toBe(false)
})
