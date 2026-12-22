import { getApiErrorStatus } from '@iivanpopov/kubb/client'
import { queryOptions } from '@tanstack/react-query'

import { toResult } from '#common/lib/result'
import { authMe } from '#gen/api/client'
import { authMeQueryKey } from '#gen/api/queries'

const AUTH_TOKEN_STORAGE_KEY = 'access_token'

export const getAuthToken = () => {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export const setAuthToken = (token: string) => {
  try {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token)
  } catch {
    // WHY: private browsing or restricted storage environments may block localStorage writes
  }
}

export const clearAuthToken = () => {
  try {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
  } catch {
    // WHY: private browsing or restricted storage environments may block localStorage writes
  }
}

export const sessionQueryOptions = () =>
  queryOptions({
    queryKey: authMeQueryKey(),
    queryFn: async ({ signal }) => {
      if (!getAuthToken()) return null
      const result = await toResult(authMe({ signal }))
      if (result.ok) return result.data

      if (getApiErrorStatus(result.error) === 401) {
        clearAuthToken()
        return null
      }

      throw result.error
    },
    retry: false,
  })
