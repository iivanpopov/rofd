import { configureClient } from "@iivanpopov/kubb/client"
import { QueryClientProvider } from "@tanstack/react-query"
import { createRouter, RouterProvider } from "@tanstack/react-router"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { toast, Toaster } from "#common/components/toast"
import { authMeQueryKey } from "#gen/api/queries"
import { routeTree } from "#gen/route-tree.gen"
import { createQueryClient } from "#routes/_/lib/query"
import { clearAuthToken, getAuthToken } from "#routes/_/modules/auth"

import "./assets/styles/tokens.css"
import "./assets/styles/reset.css"

const API_BASE_URL = "https://dummyjson.com"
const API_TIMEOUT_MS = 10_000

const queryClient = createQueryClient()

const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0,
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

configureClient({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  onRequest: ({ options }) => {
    const token = getAuthToken()
    if (!token) return
    options.headers.set("Authorization", `Bearer ${token}`)
  },
  onResponseError: ({ response }) => {
    if (response.status !== 401) return
    clearAuthToken()
    queryClient.clear()
    queryClient.setQueryData(authMeQueryKey(), null)
    toast.add({ title: "Session expired. Please sign in again.", type: "danger" })
    void router.navigate({ to: "/login" })
  },
})

const rootElement = document.querySelector("#root")
if (!rootElement) throw new Error("Root element #root not found")

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Toaster>
        <RouterProvider router={router} />
      </Toaster>
    </QueryClientProvider>
  </StrictMode>,
)
