import { queryOptions } from '@tanstack/react-query'

import type { RequestFetchOptions } from '../_/client'

import { apiClient } from '../_/client'

import type { Product } from './index'

interface ProductPath {
  id: number
}

interface GetProductByIdOptions {
  path: ProductPath
  options?: RequestFetchOptions
}

export interface PatchProductBody {
  title?: string
  description?: string
  price?: number
}

interface PatchProductByIdOptions {
  path: ProductPath
  body: PatchProductBody
  options?: RequestFetchOptions
}

export interface DeleteProductResponse {
  id: number
  isDeleted: boolean
  deletedOn: string
}

interface DeleteProductByIdOptions {
  path: ProductPath
  options?: RequestFetchOptions
}

export const getProductById = ({ path, options }: GetProductByIdOptions) =>
  apiClient<Product>(`/products/${path.id}`, options)

export const patchProductById = ({ path, body, options }: PatchProductByIdOptions) =>
  apiClient<Product>(`/products/${path.id}`, { ...options, method: 'PATCH', body })

export const deleteProductById = ({ path, options }: DeleteProductByIdOptions) =>
  apiClient<DeleteProductResponse>(`/products/${path.id}`, { ...options, method: 'DELETE' })

export const productByIdQueryKey = (params?: Pick<GetProductByIdOptions, 'path'>) =>
  params ? (['products', 'detail', params.path.id] as const) : (['products', 'detail'] as const)

export const productByIdQueryOptions = ({ path, options }: GetProductByIdOptions) =>
  queryOptions({
    queryKey: productByIdQueryKey({ path }),
    queryFn: ({ signal }) => getProductById({ path, options: { signal, ...options } }),
  })
