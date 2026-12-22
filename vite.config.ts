import { oxfmt } from "@iivanpopov/oxfmt"
import { architectureRules, reactRules, tsRules } from "@rofd/lint/presets"
import { defineConfig } from "vite-plus"

export default defineConfig({
  fmt: oxfmt({
    ignorePatterns: ["**/.agents/**"],
  }),
  lint: {
    plugins: ["oxc", "typescript", "unicorn", "react", "import"],
    jsPlugins: [
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      { name: "rofd", specifier: "@rofd/lint" },
    ],
    ignorePatterns: ["**/dist/**", "**/gen/**", "**/.agents/**"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    categories: {
      correctness: "error",
    },
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      ...tsRules,
    },
    overrides: [
      {
        files: ["examples/*/src/**/*.{ts,tsx}"],
        rules: {
          ...architectureRules,
          ...reactRules,
        },
      },
    ],
  },
})
