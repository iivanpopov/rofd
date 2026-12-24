import type { FetchOptions } from "ofetch"
import { ofetch } from "ofetch"

export type RequestFetchOptions = Omit<FetchOptions<"json">, "method" | "body" | "query">

export interface InitApiOptions {
  getAccessToken?: () => string | null
  onUnauthorized?: () => void
}

let apiConfig: InitApiOptions = {}

export const initApi = (options: InitApiOptions) => {
  apiConfig = options
}

export const apiClient = ofetch.create({
  baseURL: import.meta.env.VITE_API_URL ?? "https://dummyjson.com",
  retry: 0,
  timeout: 15_000,
  onRequest: ({ options }) => {
    const token = apiConfig.getAccessToken?.()
    if (!token) return
    const headers = new Headers(options.headers)
    if (!headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`)
    options.headers = headers
  },
  onResponseError: ({ request, response }) => {
    const url = typeof request === "string" ? request : request.url
    if (response.status === 401 && !url.includes("/auth/login") && !url.includes("/auth/me")) {
      apiConfig.onUnauthorized?.()
    }
  },
})
