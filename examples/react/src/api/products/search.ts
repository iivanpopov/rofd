import { queryOptions } from '@tanstack/react-query'

import type { RequestFetchOptions } from '../_/client'

import { apiClient } from '../_/client'

import type { GetProductsQuery, ProductsResponse } from './index'

export interface ProductsSearchQuery extends GetProductsQuery {
  q: string
}

interface GetProductsSearchOptions {
  query: ProductsSearchQuery
  options?: RequestFetchOptions
}

export const getProductsSearch = ({ query, options }: GetProductsSearchOptions) =>
  apiClient<ProductsResponse>('/products/search', { ...options, query })

export const productsSearchQueryKey = (params?: Pick<GetProductsSearchOptions, 'query'>) =>
  params ? (['products', 'search', params.query] as const) : (['products', 'search'] as const)

export const productsSearchQueryOptions = ({ query, options }: GetProductsSearchOptions) =>
  queryOptions({
    queryKey: productsSearchQueryKey({ query }),
    queryFn: ({ signal }) => getProductsSearch({ query, options: { signal, ...options } }),
  })
