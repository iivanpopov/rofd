import { QueryClientProvider } from "@tanstack/react-query"
import { createRouter, RouterProvider } from "@tanstack/react-router"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { authMeQueryKey } from "#api/auth/me"
import { initApi } from "#api/client"
import { createQueryClient } from "#app/_/lib/query"
import { clearAuthToken, getAuthToken } from "#app/_/modules/auth"
import { toast, Toaster } from "#common/components/toast"
import { routeTree } from "#gen/route-tree.gen"

import "./assets/styles/tokens.css"
import "./assets/styles/reset.css"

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

initApi({
  getAccessToken: getAuthToken,
  onUnauthorized: () => {
    clearAuthToken()
    queryClient.clear()
    queryClient.setQueryData(authMeQueryKey(), null)
    toast.add({ title: "Session expired. Please sign in again.", type: "danger" })
    void router.navigate({ to: "/login" })
  },
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Toaster>
        <RouterProvider router={router} />
      </Toaster>
    </QueryClientProvider>
  </StrictMode>,
)
