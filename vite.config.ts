import { architectureRules, reactRules, tsRules } from '@rofd/lint/presets'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: {
    printWidth: 100,
    semi: false,
    singleQuote: true,
    ignorePatterns: ['**/dist/**', '**/gen/**', '**/.agents/**'],
    sortImports: {
      groups: [
        'type-builtin',
        'builtin',
        'type-external',
        'external',
        'icons',
        ['type-subpath', 'type-internal'],
        ['subpath', 'internal'],
        'type-parent',
        'parent',
        'type-sibling',
        'sibling',
        'type-index',
        'index',
        'style',
        ['side_effect', 'side_effect_style'],
        'unknown',
      ],
      customGroups: [
        {
          groupName: 'icons',
          elementNamePattern: ['~icons/**', 'virtual:icons/**'],
        },
      ],
    },
  },
  lint: {
    plugins: ['oxc', 'typescript', 'unicorn', 'react', 'import'],
    jsPlugins: [
      { name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' },
      { name: 'rofd', specifier: '@rofd/lint' },
    ],
    ignorePatterns: ['**/dist/**', '**/gen/**', '**/.agents/**'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    categories: {
      correctness: 'error',
    },
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      ...tsRules,
    },
    overrides: [
      {
        files: ['examples/*/src/**/*.{ts,tsx}'],
        rules: {
          ...architectureRules,
          ...reactRules,
        },
      },
    ],
  },
})
