import { oxfmt } from "@iivanpopov/oxfmt"
import { oxlint } from "@iivanpopov/oxlint"
import { rofd } from "@rofd/lint"
import { defineConfig } from "vite-plus"

export default defineConfig({
  fmt: oxfmt({
    ignorePatterns: ["**/.agents/**"],
  }),
  lint: oxlint(
    {
      vitePlus: true,
      vitest: true,
      react: true,
      tanstackRouter: true,
      ignorePatterns: ["examples/*/gen/**", "**/.agents/**"],
      overrides: [
        {
          // WHY: Oxlint and Stylelint load these plugin and config entry points by default export.
          files: ["packages/lint/src/index.ts", "packages/stylelint/src/{index,plugins}.ts"],
          rules: {
            "import/no-default-export": "off",
          },
        },
      ],
    },
    rofd({
      files: ["examples/*/src/**/*.{ts,tsx}"],
      react: true,
      tanstackRouter: true,
    }),
  ),
})
