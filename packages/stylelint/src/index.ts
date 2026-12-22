import { createRequire } from 'node:module'

import type { Config } from 'stylelint'

import { plugins, rules } from './plugins'

const requireFromPackage = createRequire(import.meta.url)

export { plugins, rules } from './plugins'

export const defineConfig = (overrides: Config = {}): Config => {
  const defaultExtends = [
    requireFromPackage.resolve('stylelint-config-standard'),
    requireFromPackage.resolve('stylelint-config-recess-order'),
  ]

  const userExtends = Array.isArray(overrides.extends)
    ? overrides.extends
    : overrides.extends
      ? [overrides.extends]
      : []

  const userPlugins = Array.isArray(overrides.plugins)
    ? overrides.plugins
    : overrides.plugins
      ? [overrides.plugins]
      : []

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
        files: ['**/*.module.css', '**/*.module.scss', '**/*.module.sass', '**/*.module.less'],
        rules: {
          'selector-class-pattern': [
            '^[a-z][a-zA-Z0-9]*$',
            {
              message: 'Expected CSS Module class selector to be camelCase',
            },
          ],
          'selector-pseudo-class-no-unknown': [
            true,
            {
              ignorePseudoClasses: ['global', 'local'],
            },
          ],
        },
      },
      ...userOverrides,
    ],
  }
}

export const config: Config = defineConfig()

export default config
