import { queryOptions } from '@tanstack/react-query'

import type { RequestFetchOptions } from '../../_/client'
import type { GetProductsQuery, ProductsResponse } from '../index'

import { apiClient } from '../../_/client'

interface ProductsByCategoryPath {
  slug: string
}

interface GetProductsByCategoryOptions {
  path: ProductsByCategoryPath
  query?: GetProductsQuery
  options?: RequestFetchOptions
}

export const getProductsByCategory = ({ path, query, options }: GetProductsByCategoryOptions) =>
  apiClient<ProductsResponse>(`/products/category/${path.slug}`, { ...options, query })

export const productsByCategoryQueryKey = (
  params?: Pick<GetProductsByCategoryOptions, 'path' | 'query'>,
) =>
  params
    ? (['products', 'category', params.path.slug, params.query] as const)
    : (['products', 'category'] as const)

export const productsByCategoryQueryOptions = ({
  path,
  query,
  options,
}: GetProductsByCategoryOptions) =>
  queryOptions({
    queryKey: productsByCategoryQueryKey({ path, query }),
    queryFn: ({ signal }) =>
      getProductsByCategory({ path, query, options: { signal, ...options } }),
  })
