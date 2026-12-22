import { getApiErrorMessage, getApiErrorStatus } from '@iivanpopov/kubb/client'
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { toast } from '#common/components/toast'

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => {
          const status = getApiErrorStatus(error)
          if (status && status < 500) return false
          return failureCount < 1
        },
      },
    },
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.state.data) return
        toast.add({ title: getApiErrorMessage(error), type: 'danger' })
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.isSilentError) return
        toast.add({ title: getApiErrorMessage(error), type: 'danger' })
      },
    }),
  })
