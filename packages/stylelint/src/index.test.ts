import stylelint from "stylelint"
import { expect, it } from "vite-plus/test"

import defaultConfig, { defineConfig, plugins, rules } from "./index"

it("Should register every custom rofd/* stylelint plugin declared in rules", () => {
  const pluginNames = plugins
    .map((plugin) => ("ruleName" in plugin ? plugin.ruleName : (plugin.default?.ruleName ?? "")))
    .toSorted()
  const configRofdRules = Object.keys(rules)
    .filter((name) => name.startsWith("rofd/"))
    .toSorted()

  expect(configRofdRules).toStrictEqual(pluginNames)
})

it("Should validate compliant CSS Modules and catch violations with defaultConfig and defineConfig", async () => {
  const valid = await stylelint.lint({
    codeFilename: "src/common/components/button/button.module.css",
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

  expect(valid.results[0].parseErrors).toStrictEqual([])
  expect(valid.results[0].warnings).toStrictEqual([])

  const invalid = await stylelint.lint({
    codeFilename: "src/common/components/button/button.module.css",
    config: defineConfig(),
    code: `
      .button {
        color: #f00;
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

  const ruleIds = invalid.results[0].warnings.map((warning) => warning.rule).toSorted()
  expect(ruleIds).toStrictEqual([
    "rofd/canonical-class-names",
    "rofd/data-attribute-style",
    "rofd/no-modifier-classes",
    "rofd/no-raw-color",
  ])
})

it("Should lint <style> blocks in Svelte components and allow :global escapes", async () => {
  const lint = async (css: string) => {
    const result = await stylelint.lint({
      codeFilename: "src/routes/_/components/device-card.svelte",
      config: defaultConfig,
      code: `<script lang="ts">let value = $state(0)</script>
        <button>{value}</button>
        <style>${css}</style>`,
    })
    expect(result.results[0].parseErrors).toStrictEqual([])
    return result.results[0].warnings.map((warning) => warning.rule).toSorted()
  }

  await expect(lint(".root :global(.external) { color: var(--text); }")).resolves.toStrictEqual([])
  await expect(lint(".root :global { .active { color: var(--text); } }")).resolves.toStrictEqual([])

  await expect(
    lint(".deviceCard .primary .hint[data-loading='true'] { color: #fff; }"),
  ).resolves.toStrictEqual([
    "rofd/canonical-class-names",
    "rofd/data-attribute-style",
    "rofd/no-modifier-classes",
    "rofd/no-raw-color",
    "rofd/require-root-class",
  ])
})
