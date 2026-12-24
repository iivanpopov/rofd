import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"

import { sessionQueryOptions } from "#routes/_/modules/auth"

const AuthLayout = () => <Outlet />

export const Route = createFileRoute("/_auth")({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.query({
      ...sessionQueryOptions(),
      staleTime: "static",
    })
    if (user) {
      throw redirect({ to: "/profile" })
    }
  },
  component: AuthLayout,
})
