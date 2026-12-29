# TanStack Router and Query

## TanStack Router

Set `routeFileIgnorePattern: "^_$"` so private directories stay outside route discovery. Nested route sections, route-owned modules, and their hooks may use `getRouteApi(routeId)` or other TanStack Router APIs (and `src/router.tsx`) without importing a route-defining file such as `__root.tsx` or `index.tsx`. Passing narrow domain inputs into modules remains a good choice when it improves reuse, not a lint requirement.

Keep shareable filters, tabs and pagination in search parameters. Supply schema fallbacks for malformed values and strip defaults with `stripSearchParams`. Parse and stringify dynamic path parameters at the route boundary so links and readers agree on their types.

- When auth or primary data gates entry, use `beforeLoad` or `loader` with `pendingComponent`. Handle `redirect` and `notFound` at that boundary.
- For independent sections backed by Query, render the shell immediately and give each section a Suspense boundary and `useSuspenseQuery`. Use the same options for any loader prefetch.

## TanStack Query

For a manual browser client using `ofetch`, initialize auth in `src/main.tsx`. Set a timeout and disable transport retries when Query owns retries. Let HTTP failures reject.

Keep GET key and option builders beside manual endpoints. For `getProductById`, expose `productByIdQueryKey` and `productByIdQueryOptions`. Derive keys from path and query parameters, allowing prefix invalidation. For generated clients, use their existing keys and options.

Choose options for the exact endpoint being read, including separate list, search and category endpoints. Apply `enabled`, `staleTime` and `select` at the consumer. Extract a hook only for added behavior such as auth gating or shared cache coordination.

## Mutations

Pass the request function to `useMutation`. In the submit handler, await `toResult(mutation.mutateAsync(...))` from `#common/lib/result`. Handle failure and return before updating caches, navigating or closing the dialog.

Keep success work in that handler. Reserve mutation callbacks for optimistic updates and shared cache policy. Handle global failures such as session expiry in `MutationCache.onError` and `QueryCache.onError` in `src/routes/_/lib/query.ts`. Use `Promise.allSettled` when independent writes can partially succeed.
