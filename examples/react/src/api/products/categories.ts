import { queryOptions } from '@tanstack/react-query'

import type { RequestFetchOptions } from '../_/client'

import { apiClient } from '../_/client'

export interface ProductCategory {
  slug: string
  name: string
  url: string
}

interface GetProductCategoriesOptions {
  options?: RequestFetchOptions
}

export const getProductCategories = ({ options }: GetProductCategoriesOptions = {}) =>
  apiClient<ProductCategory[]>('/products/categories', options)

export const productCategoriesQueryKey = () => ['products', 'categories'] as const

export const productCategoriesQueryOptions = ({ options }: GetProductCategoriesOptions = {}) =>
  queryOptions({
    queryKey: productCategoriesQueryKey(),
    queryFn: ({ signal }) => getProductCategories({ options: { signal, ...options } }),
    staleTime: 10 * 60_000,
  })
