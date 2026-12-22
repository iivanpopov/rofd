import { queryOptions } from '@tanstack/react-query'

import type { RequestFetchOptions } from '../_/client'

import { apiClient } from '../_/client'

export interface AuthUser {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  image: string
  role?: string
}

interface GetAuthMeOptions {
  options?: RequestFetchOptions
}

export const getAuthMe = ({ options }: GetAuthMeOptions = {}) =>
  apiClient<AuthUser>('/auth/me', options)

export const authMeQueryKey = () => ['auth', 'me'] as const

export const authMeQueryOptions = ({ options }: GetAuthMeOptions = {}) =>
  queryOptions({
    queryKey: authMeQueryKey(),
    queryFn: ({ signal }) => getAuthMe({ options: { signal, ...options } }),
    retry: false,
  })
