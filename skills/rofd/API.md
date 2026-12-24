# API contracts

## Manual endpoints

Mirror backend paths in `src/api/` under `#api/*`. Use `$` for parameters even when the UI router uses different syntax. For example, `products/$id.ts` and `products/search.ts` own different endpoints.

Start with a flat file. When children or companion files appear, promote it to `<segment>/index.ts`. Each entry exposes only its own operations and DTOs. Keep shared resource DTOs at the resource root and leave out the API root index.

Name operations after the HTTP verb and resource, such as `getProductById`. Accept one object with the relevant `path`, `query`, `body` and transport `options`.

Keep the transport in `src/api/_/client.ts`. Expose configuration and normalized errors through `src/api/client.ts` as needed. Inject authentication, fetch and error handling where the application creates the client. Scope user-specific configuration to its request on the server.

## Manual and generated clients

Use the DTO directly when its shape and meaning fit the consumer. When they differ, keep the wire contract with the client and put a pure mapper and domain type in the owner's `lib/<topic>.ts`. For example, an order mapper can parse `placed_at` into a Date and validate the status. Map edits back to the request DTO before submission.

Apply display projections at the consumer. Write cache updates in the same representation as the original read. Check whether failures reject or resolve as results before choosing the recovery path.
