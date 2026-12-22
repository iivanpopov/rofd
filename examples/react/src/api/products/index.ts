import { queryOptions } from '@tanstack/react-query'

import type { RequestFetchOptions } from '../_/client'

import { apiClient } from '../_/client'

export interface ProductReview {
  rating: number
  comment: string
  date: string
  reviewerName: string
}

export interface Product {
  id: number
  title: string
  description: string
  category: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand?: string
  availabilityStatus?: string
  thumbnail: string
  images: string[]
  reviews?: ProductReview[]
}

export interface ProductsResponse {
  products: Product[]
  total: number
  skip: number
  limit: number
}

export interface GetProductsQuery {
  limit?: number
  skip?: number
  sortBy?: 'price' | 'rating' | 'title'
  order?: 'asc' | 'desc'
}

interface GetProductsOptions {
  query?: GetProductsQuery
  options?: RequestFetchOptions
}

export const getProducts = ({ query, options }: GetProductsOptions = {}) =>
  apiClient<ProductsResponse>('/products', { ...options, query })

export const productsQueryKey = (params?: Pick<GetProductsOptions, 'query'>) =>
  params?.query ? (['products', 'list', params.query] as const) : (['products'] as const)

export const productsQueryOptions = ({ query, options }: GetProductsOptions = {}) =>
  queryOptions({
    queryKey: productsQueryKey({ query }),
    queryFn: ({ signal }) => getProducts({ query, options: { signal, ...options } }),
  })
