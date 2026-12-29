# Route boundaries

## Choose the execution environment

Check the adapter, fallback and inherited page options before placing a request.

- **Static SPA** with a fallback and `ssr = false`. Initialize the browser client in `src/hooks.client.ts`. Use universal loads for route data and submit to the deployed backend. A static host can serve prerendered results but cannot execute server actions at request time.
- **Server runtime**. Keep per-request credentials in `event.locals`, pass the request's `fetch` to the client and keep private helpers in `lib/*.server.ts` outside browser-facing exports. Use server loads for private reads and page actions for form submissions.

## Keep route files isolated

Never import route-defining files (`+page.svelte`, `+layout.ts`, `+server.ts`, and similar) from other files in `src/routes/`, even inside the same subtree. Local `./$types` imports and paired route tests (`+page.server.test.ts` importing `./+page.server.ts`) remain allowed only for real route files.

Route-owned modules belong to `routes` and may import `$app/*` (including `$app/paths`, `$app/navigation`, and `$app/state`) directly. Passing parsed values or completion callbacks into a module is a composition choice for reuse and testing, not a linter rule. Keep shareable filters in the URL. For typed path matchers, use [`defineParams` in `src/params/index.ts`](https://svelte.dev/docs/kit/advanced-routing#Matching).

A session key shared by `src/hooks.client.ts` and several branches belongs in `src/routes/_/constants/session.ts`. OAuth exchange logic used only by a callback stays with that route. Check repeated loads and preloading before consuming a single-use code.

## Choose who refreshes each read

- **Kit load**. Track the request URL or declare a dependency with `depends`. Invalidate that same dependency after a successful write.
- **Svelte Query**. Reuse the client's query keys for reads and invalidation. If a load also needs the data, use the same cache to avoid a second fetch on mount.

With `throwOnError: false`, check the response status and required data before persisting a session, redirecting or closing a form. Keep Kit's `redirect` and `error` outside broad catches and result wrappers.
