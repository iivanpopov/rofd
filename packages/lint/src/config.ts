import type { DummyRuleMap, OxlintConfig, OxlintOverride } from "vite-plus/lint"

export interface RofdLintOptions {
  files?: string[]
  architecture?: boolean
  ts?: boolean
  react?: boolean
  tanstackRouter?: boolean
  sveltekit?: boolean
  rules?: DummyRuleMap
  ignorePatterns?: string[]
  overrides?: OxlintOverride[]
}

const ARCHITECTURE_RULES: DummyRuleMap = {
  "rofd/layer-boundaries": "error",
  "rofd/internal-visibility": "error",
  "rofd/module-boundaries": "error",
  "rofd/route-isolation": "error",
  "rofd/import-paths": "error",
  "rofd/constant-placement": "error",
  "rofd/slice-structure": "error",
  "rofd/slice-content": "error",
  "rofd/no-barrel-files": "error",
  "rofd/no-self-import": "error",
  "rofd/no-unknown-layer": "error",
  "rofd/filename-case": "error",
}

const TS_RULES: DummyRuleMap = {
  "rofd/no-ts-enum": "error",
  "rofd/constant-naming": "error",
  "rofd/const-enum-style": "error",
  "rofd/naming-abbreviations": "error",
  "rofd/schema-naming": "error",
  "rofd/only-why-comments": "error",
}

const REACT_RULES: DummyRuleMap = {
  "rofd/ref-naming": "error",
  "rofd/react-slice-content": "error",
  "rofd/no-context-provider": "error",
  "rofd/component-props-type": "error",
  "rofd/one-component-per-file": "error",
  "rofd/no-jsx-ternary": "error",
  "rofd/no-hook-destructuring": "error",
  "rofd/model-hook-structure": "error",
  "rofd/hook-section-order": "error",
}

const SVELTEKIT_ARCHITECTURE_RULES = [
  "rofd/layer-boundaries",
  "rofd/module-boundaries",
  "rofd/route-isolation",
  "rofd/import-paths",
  "rofd/constant-placement",
  "rofd/slice-structure",
  "rofd/slice-content",
  "rofd/no-unknown-layer",
  "rofd/filename-case",
] as const

const buildRules = (options: RofdLintOptions): DummyRuleMap => {
  const {
    architecture = true,
    ts = true,
    react = false,
    tanstackRouter = false,
    sveltekit = false,
  } = options

  if (sveltekit && (react || tanstackRouter)) {
    throw new Error("`sveltekit` cannot be combined with `react` or `tanstackRouter` in rofd().")
  }

  const rules: DummyRuleMap = {}

  if (architecture) {
    Object.assign(rules, ARCHITECTURE_RULES)

    if (sveltekit) {
      for (const ruleId of SVELTEKIT_ARCHITECTURE_RULES) {
        rules[ruleId] = ["error", "sveltekit"]
      }
    }

    if (react) {
      rules["rofd/slice-structure"] = ["error", "react"]
    }

    if (tanstackRouter) {
      rules["rofd/filename-case"] = ["error", "tanstack"]
      rules["rofd/no-barrel-files"] = ["error", "tanstack"]
    }
  }

  if (ts) {
    Object.assign(rules, TS_RULES)
    if (sveltekit) {
      rules["rofd/constant-naming"] = ["error", "sveltekit"]
    }
  }

  if (react) {
    Object.assign(rules, REACT_RULES)
  }

  if (sveltekit) {
    rules["rofd/svelte-props-type"] = "error"
    rules["rofd/svelte-script-order"] = "error"
  }

  if (options.rules) {
    Object.assign(rules, options.rules)
  }

  return rules
}

export const rofd = (options: RofdLintOptions = {}): OxlintConfig => {
  const ignorePatterns = [
    ...(options.sveltekit ? [".svelte-kit/**"] : []),
    ...(options.ignorePatterns ?? []),
  ]

  const resolvedRules = buildRules(options)
  const overrides: OxlintOverride[] = [
    ...(options.files ? [{ files: options.files, rules: resolvedRules }] : []),
    ...(options.overrides ?? []),
  ]

  return {
    jsPlugins: [{ name: "rofd", specifier: "@rofd/lint" }],
    ...(ignorePatterns.length > 0 ? { ignorePatterns } : {}),
    ...(options.files ? {} : { rules: resolvedRules }),
    ...(overrides.length > 0 ? { overrides } : {}),
  }
}
