import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"

import { sessionQueryOptions } from "#routes/_/modules/auth"

const AuthorizedLayout = () => <Outlet />

export const Route = createFileRoute("/_authorized")({
  beforeLoad: async ({ context, location }) => {
    const user = await context.queryClient.query({
      ...sessionQueryOptions(),
      staleTime: "static",
    })
    if (!user) {
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      })
    }
    return { user }
  },
  component: AuthorizedLayout,
})
