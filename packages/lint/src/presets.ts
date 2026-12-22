import type { DummyRuleMap } from "vite-plus/lint"

export type RulePreset = DummyRuleMap

export const architectureRules: RulePreset = {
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
  "import/no-cycle": "error",
}

export const tsRules: RulePreset = {
  "rofd/no-default-export": "error",
  "rofd/no-inline-type-export": "error",
  "rofd/explicit-length-check": "error",
  "rofd/no-ts-enum": "error",
  "rofd/constant-naming": "error",
  "rofd/const-enum-style": "error",
  "rofd/handler-naming": "error",
  "rofd/naming-abbreviations": "error",
  "rofd/schema-naming": "error",
  "rofd/ref-naming": "error",
  "rofd/only-why-comments": "error",
  "typescript/no-empty-object-type": "error",
  "typescript/no-explicit-any": "error",
  "typescript/no-unnecessary-type-conversion": "error",
  "typescript/consistent-type-imports": [
    "error",
    { prefer: "type-imports", fixStyle: "separate-type-imports" },
  ],
  "typescript/consistent-type-exports": [
    "error",
    { fixMixedExportsWithInlineTypeSpecifier: false },
  ],
  "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
  "func-style": ["error", "expression", { overrides: { namedExports: "expression" } }],
  "prefer-arrow-callback": "error",
}

export const reactRules: RulePreset = {
  "rofd/no-context-provider": "error",
  "rofd/no-react-default-import": "error",
  "rofd/component-props-type": "error",
  "rofd/one-component-per-file": "error",
  "rofd/no-jsx-ternary": "error",
  "rofd/no-hook-destructuring": "error",
  "rofd/model-hook-structure": "error",
  "rofd/hook-section-order": "error",
  // WHY: TanStack Router throws plain redirect() and notFound() objects from beforeLoad/loader
  "@typescript-eslint/only-throw-error": "off",
  "react/exhaustive-deps": "error",
  "react/refs": "error",
  "no-restricted-imports": [
    "error",
    {
      paths: [
        {
          name: "react",
          importNames: ["useContext"],
          message: "Use `use` from 'react' instead of `useContext`.",
        },
      ],
    },
  ],
}

export const recommendedRules: RulePreset = {
  ...architectureRules,
  ...tsRules,
  ...reactRules,
}

export const presets = {
  architecture: architectureRules,
  ts: tsRules,
  react: reactRules,
  recommended: recommendedRules,
} as const
