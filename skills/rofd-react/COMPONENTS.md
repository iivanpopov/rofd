# React component contracts

## Controls

Wrap accessible headless primitives for interactive controls. Keep adapters shared by UI wrappers in `common/components/_/`. For CSS Modules, merge the caller's class with `cn(styles.root, className)`. Emit boolean presence attributes as `data-loading={loading ? "" : undefined}`.

Import decorative icons through `unplugin-icons` using `~icons/<collection>/<name>`. Hide the icon from assistive technology and label the control when the icon is its only content.

## Composition

Use a flat component for fixed structure such as a button. When callers choose or rearrange parts, expose a plain namespace such as `export const Select = { Root, Trigger, Value, Content, Item }`. Compose parts at the call site.

Use private context for implicit state shared by compound parts. Elsewhere, try composition through `children` before introducing context for props forwarded through several levels.

## Overlays

Keep a single-page drawer local. For app-wide overlays, render one host in the root shell. In TanStack Router this is `src/routes/__root.tsx`. Use a discriminated union for the active target and payload. Keep visibility separate from the target.

The host owns focus, visibility and cleanup. Domain forms report completion through callbacks such as `onSaved`.

With Base UI, render the body unconditionally inside `Content`. On close, set `isOpen` to false and keep the payload through the exit transition. Clear it in `onOpenChangeComplete` only if the overlay is still closed and the target is unchanged. Key the form by entity when switching targets should reset its draft.
