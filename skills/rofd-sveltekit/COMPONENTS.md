# Component ownership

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
- When wrapping a native control, preserve the caller's classes, handlers and accessibility attributes. Scope `:global` to markup owned by another component.
