# @rofd/stylelint

This package provides a Stylelint configuration and custom CSS Modules rules for ROFD projects.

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

Run Stylelint from the application root to check CSS at every route depth, including `src/app/_/modules/` and `src/app/shop/_/modules/`.

```bash
pnpm exec stylelint "src/**/*.css"
```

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
| `rofd/no-modifier-classes`   | Disallows state, size, variant, tone, orientation, and side modifier classes in CSS Modules.                                  |
| `rofd/canonical-class-names` | Replaces common synonym classes (`.page`, `.hint`, `.row`, `.buttons`, `.feedback`, `.actionIcon`) with canonical role names. |
| `rofd/no-global-selector`    | Disallows `:global` in CSS Modules.                                                                                           |
| `rofd/require-root-class`    | Requires `.root` instead of filename-matching or generic `.container` and `.page` wrappers.                                   |
| `rofd/no-raw-color`          | Requires `var(--*)` design tokens for colors in CSS Modules.                                                                  |

## License

ISC
