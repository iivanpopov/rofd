import type { Rule } from "vite-plus/lint/plugins"
import { RuleTester } from "vite-plus/lint/plugins-dev"
import { expect, it } from "vite-plus/test"

import type { ImportSourceInfo } from "./imports"
import { createImportSourceVisitor } from "./imports"

const collectImportsFromCode = (code: string): ImportSourceInfo[] => {
  const collected: ImportSourceInfo[] = []
  const prevDescribe = RuleTester.describe
  const prevIt = RuleTester.it

  RuleTester.describe = (_name, fn) => {
    fn()
  }
  RuleTester.it = (_name, fn) => {
    fn()
  }

  try {
    const rule: Rule = {
      createOnce() {
        return createImportSourceVisitor((info) => {
          collected.push(info)
        })
      },
    }

    const tester = new RuleTester({
      languageOptions: { parserOptions: { lang: "tsx" } },
    })

    tester.run("collect-imports", rule, {
      valid: [{ code, filename: "/project/src/app/index.tsx" }],
      invalid: [],
    })
  } finally {
    RuleTester.describe = prevDescribe
    RuleTester.it = prevIt
  }

  return collected
}

it("createImportSourceVisitor extracts static, type-only, re-export, dynamic, and TS import() sources", () => {
  const imports = collectImportsFromCode(`
    import { Button } from '#common/components/button'
    import type { Product } from '#api/products'
    export { ProductCard } from './components/product-card'
    export type { AuthUser } from '#api/auth/me'
    export * from './constants'
    const lazy = () => import('#app/_/modules/auth')
    type LazyType = import('#app/_/modules/products').ProductCardRootProps
  `)

  expect(
    imports.map((item) => ({
      source: item.source,
      kind: item.kind,
      isTypeOnly: item.isTypeOnly,
    })),
  ).toEqual([
    { source: "#common/components/button", kind: "import", isTypeOnly: false },
    { source: "#api/products", kind: "import", isTypeOnly: true },
    { source: "./components/product-card", kind: "export-named", isTypeOnly: false },
    { source: "#api/auth/me", kind: "export-named", isTypeOnly: true },
    { source: "./constants", kind: "export-all", isTypeOnly: false },
    { source: "#app/_/modules/auth", kind: "dynamic-import", isTypeOnly: false },
    { source: "#app/_/modules/products", kind: "ts-import-type", isTypeOnly: true },
  ])
})

it("createImportSourceVisitor ignores non-literal dynamic imports and local exports without source", () => {
  const imports = collectImportsFromCode(`
    export const x = 1
    const load = (name: string) => import(name)
  `)

  expect(imports).toEqual([])
})
