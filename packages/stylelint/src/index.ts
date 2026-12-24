import { createRequire } from "node:module"

import type { Config } from "stylelint"

import { plugins, rules } from "./plugins"

const requireFromPackage = createRequire(import.meta.url)

export { plugins, rules } from "./plugins"

const toArray = <T>(value: T | T[] | undefined): T[] => {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

export const defineConfig = (overrides: Config = {}): Config => {
  const defaultExtends = [
    requireFromPackage.resolve("stylelint-config-standard"),
    requireFromPackage.resolve("stylelint-config-recess-order"),
  ]

  const userExtends = toArray(overrides.extends)
  const userPlugins = toArray(overrides.plugins)

  const userOverrides = overrides.overrides ?? []

  return {
    ...overrides,
    extends: [...defaultExtends, ...userExtends],
    plugins: [...plugins, ...userPlugins],
    rules: {
      ...rules,
      ...overrides.rules,
    },
    overrides: [
      {
        files: ["**/*.module.css", "**/*.module.scss", "**/*.module.sass", "**/*.module.less"],
        rules: {
          "selector-class-pattern": [
            "^[a-z][a-zA-Z0-9]*$",
            {
              message: "Expected CSS Module class selector to be camelCase",
            },
          ],
          "selector-pseudo-class-no-unknown": [
            true,
            {
              ignorePseudoClasses: ["global", "local"],
            },
          ],
        },
      },
      {
        files: ["**/*.svelte"],
        customSyntax: requireFromPackage.resolve("postcss-html"),
        rules: {
          "selector-pseudo-class-no-unknown": [true, { ignorePseudoClasses: ["global"] }],
          "selector-class-pattern": null,
        },
      },
      ...userOverrides,
    ],
  }
}

export const config: Config = defineConfig()

export default config
