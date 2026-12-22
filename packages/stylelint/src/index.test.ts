import stylelint from 'stylelint'
import { expect, it } from 'vite-plus/test'

import defaultPlugins from './plugins'

import defaultConfig, { config, defineConfig, plugins, rules } from './index'

it('exports all custom rofd/* stylelint plugins matching rules and default config', () => {
  expect(defaultConfig).toBe(config)
  expect(defaultPlugins).toBe(plugins)

  const pluginNames = plugins
    .map((plugin) => ('ruleName' in plugin ? plugin.ruleName : (plugin.default?.ruleName ?? '')))
    .sort()
  const configRofdRules = Object.keys(rules)
    .filter((name) => name.startsWith('rofd/'))
    .sort()

  expect(configRofdRules).toEqual(pluginNames)
})

it('default config and defineConfig validate compliant CSS Modules and catch violations', async () => {
  const valid = await stylelint.lint({
    codeFilename: 'src/common/components/button/button.module.css',
    config: defaultConfig,
    code: `
      .root {
        display: inline-flex;
        color: var(--color-text);
        background: var(--color-surface);

        &[data-variant='primary'] {
          background: var(--color-accent);
        }

        &[data-loading] {
          opacity: 0.6;
        }
      }
    `,
  })

  expect(valid.results[0].parseErrors).toEqual([])
  expect(valid.results[0].warnings).toEqual([])

  const invalid = await stylelint.lint({
    codeFilename: 'src/common/components/button/button.module.css',
    config: defineConfig(),
    code: `
      .button {
        color: #ff0000;
      }

      .hint {
        color: var(--color-text);
      }

      .primary {
        color: var(--color-text);
      }

      .root {
        &[data-loading='true'] {
          opacity: 0.5;
        }
      }
    `,
  })

  const ruleIds = invalid.results[0].warnings.map((warning) => warning.rule)
  expect(ruleIds).toContain('rofd/no-raw-color')
  expect(ruleIds).toContain('rofd/canonical-class-names')
  expect(ruleIds).toContain('rofd/no-modifier-classes')
  expect(ruleIds).toContain('rofd/data-attribute-style')
})
