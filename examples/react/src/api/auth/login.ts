import type { RequestFetchOptions } from '../_/client'

import { apiClient } from '../_/client'

export interface AuthLoginBody {
  username: string
  password: string
  expiresInMins?: number
}

export interface AuthLoginResponse {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  image: string
  accessToken: string
  refreshToken: string
}

interface PostAuthLoginOptions {
  body: AuthLoginBody
  options?: RequestFetchOptions
}

export const postAuthLogin = ({ body, options }: PostAuthLoginOptions) =>
  apiClient<AuthLoginResponse>('/auth/login', {
    ...options,
    method: 'POST',
    body,
  })
