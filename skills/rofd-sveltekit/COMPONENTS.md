# Component ownership

## Component structure

Put the instance `<script lang="ts">` above the markup and scoped `<style>` last. If you need a separate `<script module>`, put it first. Omit unused blocks.

### Props

Use an existing named contract when it fits. In pages and layouts, import `PageProps` or `LayoutProps` from `./$types`. Otherwise declare a local `interface Props` above `$props()`, even for one field. Use `type Props` for unions or intersections.

Destructure `$props()` at the component boundary. Keep defaults, aliases and `$bindable()` in the binding.

```ts
interface Props {
  name: string
  open?: boolean
}

let { name, open = $bindable(false) }: Props = $props()
```

### Script order

Separate nonempty groups with a blank line. Keep related declarations together within each group.

1. Imports, including type imports and side-effect imports.
2. Types and interfaces, including exported types and type-only exports, ending with `Props`.
3. `$props()` and `$props.id()`.
4. State: `$state`, `$state.raw`, `$derived`, `$derived.by`, uninitialized `let` element references, `SvelteMap`/`SvelteSet` from `svelte/reactivity`, and query/mutation factories from `@tanstack/svelte-query`. Interleave independent declarations by topic, keeping each source above its consumers.
5. Internal helpers and event handlers, including async functions.
6. Standalone effects and lifecycle calls (`$effect`, `$effect.pre`, `onMount`, `onDestroy`).
7. Public value exports, including exported functions, variables, and export lists of local values.

Keep dependencies above their consumers. A required internal declaration may appear above a consumer's section, except across the `imports` and trailing `exports` boundaries. If internal code needs a public method, define a local implementation above and export it in the final block. Place ordinary setup such as context reads before the first group that uses it.

### Scoped styles

Follow markup order in the stylesheet. Scope `:global` to markup owned by another component. Use tokens for colors. For a boolean presence flag, pair `data-loading={loading || undefined}` with `[data-loading]` so the selector stops matching when loading ends.

### Verification

Run the project's Oxlint and Stylelint checks on the changed `.svelte` files. Review block placement and blank lines separately.

## Reactive models

Keep simple state in the component. For extracted reactive state and its operations, prefer a class in `lib/<topic>.svelte.ts`. Keep pure calculations in `lib/<topic>.ts`.

A draft used only by `DeviceForm` belongs in `components/device-form/lib/device-draft.svelte.ts`. Instantiate `DeviceDraft` in the form. Keep the class private until another consumer needs the same behavior.

Decide which changes reset the instance. For an edit form, switching devices can reset the draft while a refresh of the same device should preserve unsaved input. Check both cases when the page survives navigation.

## Shared state and dialogs

Give independent forms separate instances even when they use the same class. For state shared across pages, create the instance in the nearest layout that renders every consumer and provide it through context. Check layout resets such as `+page@.svelte` before choosing the provider.

Mount a shared dialog in that layout. A page-specific dialog stays on the page. The host owns visibility and focus. The form owns validation and submission. Keep the target through the outro and clear it only if the same dialog is still closed.

## Component contracts

- Import `device-card.svelte` as `DeviceCard`. When the component owns private files, expose a named export through its folder's `index.ts`.
- Use snippets for caller-supplied markup and callbacks such as `onSaved` for domain outcomes. Use [`$bindable`](https://svelte.dev/docs/svelte/$bindable) when parent and child both edit the same value.
- When wrapping a native control, preserve the caller's classes, handlers and accessibility attributes.
