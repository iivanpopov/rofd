import { FetchError } from "ofetch"

export { initApi } from "./_/client"
export type { InitApiOptions } from "./_/client"

export const isApiError = (error: unknown): error is FetchError => error instanceof FetchError

export const getApiErrorStatus = (error: unknown): number | undefined =>
  isApiError(error) ? error.statusCode : undefined

export const getApiErrorMessage = (error: unknown): string => {
  if (isApiError(error)) {
    const data = error.data as { message?: unknown } | undefined
    if (typeof data?.message === "string" && data.message.length > 0) {
      return data.message
    }
    if (error.statusMessage) return error.statusMessage
    return `Request failed (${error.statusCode ?? "network"})`
  }

  if (error instanceof Error && error.message.length > 0) {
    return error.message
  }

  return "Unexpected request error"
}
