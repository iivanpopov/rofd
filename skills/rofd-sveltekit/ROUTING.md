# Route boundaries

## Choose the execution environment

Check the adapter, fallback and inherited page options before placing a request.

- **Static SPA** with a fallback and `ssr = false`. Initialize the browser client in `src/hooks.client.ts`. Use universal loads for route data and submit to the deployed backend. A static host can serve prerendered results but cannot execute server actions at request time.
- **Server runtime**. Keep per-request credentials in `event.locals`, pass the request's `fetch` to the client and keep private helpers in `lib/*.server.ts` outside browser-facing exports. Use server loads for private reads and page actions for form submissions.

## Keep Kit at the route boundary

Read route inputs and handle navigation in the route tree. Pass parsed values and completion callbacks into domain modules. Keep shareable filters in the URL. For typed path matchers, use [`defineParams` in `src/params.ts`](https://svelte.dev/docs/kit/advanced-routing#Matching).

A session key shared by `src/hooks.client.ts` and several branches belongs in `src/routes/_/constants/session.ts`. OAuth exchange logic used only by a callback stays with that route. Check repeated loads and preloading before consuming a single-use code.

## Choose who refreshes each read

- **Kit load**. Track the request URL or declare a dependency with `depends`. Invalidate that same dependency after a successful write.
- **Svelte Query**. Reuse the client's query keys for reads and invalidation. If a load also needs the data, use the same cache to avoid a second fetch on mount.

With `throwOnError: false`, check the response status and required data before persisting a session, redirecting or closing a form. Keep Kit's `redirect` and `error` outside broad catches and result wrappers.
