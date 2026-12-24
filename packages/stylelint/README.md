# @rofd/stylelint

This package provides a Stylelint config and custom rules for CSS Modules and scoped Svelte styles in ROFD projects.

## Install

```bash
pnpm add -D stylelint @rofd/stylelint
```

## Usage

### Use the Default Config

Extend `@rofd/stylelint` in `stylelint.config.js`:

```js
export default {
  extends: ["@rofd/stylelint"],
}
```

Run Stylelint from the app root to check CSS at every route depth, including `src/routes/_/modules/` and `src/routes/shop/_/modules/`.

```bash
pnpm exec stylelint "src/**/*.{css,svelte}"
```

The default config parses Svelte style blocks with `postcss-html`. Local role names, state attributes, root wrappers, and token colors follow the same rules as CSS Modules.

The `rofd/no-global-selector` rule applies only to CSS Modules. Use camelCase for local Svelte classes. Naming and state rules skip selectors inside `:global(...)`, inside a `:global` block, and after a bare `:global` in the same selector.

### Add Typed Overrides

Use `defineConfig` to change rules or add overrides:

```js
import { defineConfig } from "@rofd/stylelint"

export default defineConfig({
  rules: {
    "rofd/no-raw-color": null,
  },
})
```

### Use Custom Plugins Alone

Import `@rofd/stylelint/plugins` if you do not want `stylelint-config-standard` or `stylelint-config-recess-order`:

```js
import plugins, { rules } from "@rofd/stylelint/plugins"

export default {
  plugins,
  rules,
}
```

## Custom Rules

| Rule                         | Check                                                                                                                         |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `rofd/data-attribute-style`  | Requires `kebab-case` `data-*` names, presence-only booleans, and `data-size` instead of `data-ui-size`.                      |
| `rofd/no-modifier-classes`   | Disallows state, size, variant, tone, orientation, and side modifier classes in scoped styles.                                |
| `rofd/canonical-class-names` | Replaces common synonym classes (`.page`, `.hint`, `.row`, `.buttons`, `.feedback`, `.actionIcon`) with canonical role names. |
| `rofd/no-global-selector`    | Disallows `:global` in CSS Modules.                                                                                           |
| `rofd/require-root-class`    | Requires `.root` instead of filename-matching or generic `.container` and `.page` wrappers.                                   |
| `rofd/no-raw-color`          | Requires `var(--*)` design tokens for colors in scoped styles.                                                                |

## License

ISC
