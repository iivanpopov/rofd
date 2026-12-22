# @rofd/lint

This package provides an Oxlint plugin and rule presets for ROFD (Route-Oriented Fractal Design) architecture, TypeScript, and React conventions. It has no runtime dependencies.

## Install

```bash
pnpm add -D @rofd/lint
```

## Usage

Register the plugin and spread the presets you need in `vite.config.ts`:

```ts
import { architectureRules, reactRules, tsRules } from "@rofd/lint/presets"
import { defineConfig } from "vite-plus"

export default defineConfig({
  lint: {
    plugins: ["oxc", "typescript", "unicorn", "react", "import"],
    jsPlugins: [{ name: "rofd", specifier: "@rofd/lint" }],
    rules: {
      ...architectureRules,
      ...tsRules,
      ...reactRules,
    },
  },
})
```

## Presets

| Preset              | Rules Included                                                                                                                                                                                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `architectureRules` | Layer direction (`common <- api <- modules <- app`), `_/` internal visibility, module and multi-file slice boundaries, route isolation, `#` import aliases, fractal slices, barrel bans, `kebab-case` filenames, `no-default-export` (allowed in `*.config.*`), `import/no-cycle`. |
| `tsRules`           | `only-why-comments`, `no-inline-type-export`, `explicit-length-check`, `no-ts-enum`, `const-enum-style`, `handler-naming`, `naming-abbreviations`, `schema-naming`, `ref-naming`, plus TypeScript, import, and arrow-function rules.                                               |
| `reactRules`        | `no-context-provider`, `no-react-default-import`, `component-props-type`, `one-component-per-file`, `no-jsx-ternary`, `no-hook-destructuring`, `model-hook-structure`, `hook-section-order`, plus React 19 `use` and hooks rules.                                                  |
| `recommendedRules`  | Combines `architectureRules`, `tsRules`, and `reactRules`.                                                                                                                                                                                                                         |

## License

ISC
