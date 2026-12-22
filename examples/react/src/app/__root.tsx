import type { QueryClient } from '@tanstack/react-query'

import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router'

import { Overlays } from './_/components/overlays'
import { Shell } from './_/components/shell'

interface RouterContext {
  queryClient: QueryClient
}

const RootNotFound = () => (
  <div>
    <h1>Page not found</h1>
    <p>The page you requested does not exist.</p>
    <Link to="/">Back to catalog</Link>
  </div>
)

const RootLayout = () => (
  <Shell>
    <Outlet />
    <Overlays />
  </Shell>
)

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: RootNotFound,
})
