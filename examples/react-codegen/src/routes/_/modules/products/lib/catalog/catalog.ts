import type { QueryClient } from "@tanstack/react-query"

import {
  getAllProductsQueryKey,
  getProductsByCategoryQueryKey,
  searchProductsQueryKey,
} from "#gen/api/queries"

export const invalidateCatalog = async (queryClient: QueryClient, category?: string) => {
  const requests = [
    queryClient.invalidateQueries({ queryKey: getAllProductsQueryKey() }),
    queryClient.invalidateQueries({ queryKey: searchProductsQueryKey() }),
  ]
  if (category) {
    requests.push(
      queryClient.invalidateQueries({
        queryKey: getProductsByCategoryQueryKey({ path: { categoryName: category } }),
      }),
    )
  }
  await Promise.all(requests)
}
