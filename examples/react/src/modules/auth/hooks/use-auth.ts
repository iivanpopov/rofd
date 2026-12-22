import { useQuery } from '@tanstack/react-query'

import { sessionQueryOptions } from '../lib/session'

export const useCurrentUser = () => {
  const query = useQuery(sessionQueryOptions())

  return {
    user: query.data ?? null,
    isAuthenticated: !!query.data,
    isLoading: query.isLoading,
  }
}
