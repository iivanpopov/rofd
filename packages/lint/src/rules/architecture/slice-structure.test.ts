import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { afterAll } from "vite-plus/test"

import { createModuleFixture } from "../../lib/module-fixture"
import { createRuleTester } from "../../lib/rule-tester"
import { sliceStructureRule } from "./slice-structure"

const source = createModuleFixture(
  "oauth/google/index.ts",
  "providers/_/lib/token.ts",
  "providers/google/index.ts",
  "oauth/github/lib/token.ts",
  "incomplete/components/button.tsx",
  "mixed/index.ts",
  "mixed/google/index.ts",
)

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "rofd-slice-test-"))
const validEntityDir = path.join(tmpRoot, "src", "common", "components", "button")
const bareGroupDir = path.join(tmpRoot, "src", "common", "components", "cards")
const singleFileDir = path.join(tmpRoot, "src", "common", "components", "badge")
const nestedSliceEntityDir = path.join(tmpRoot, "src", "routes", "_", "components", "overlays")

fs.mkdirSync(validEntityDir, { recursive: true })
fs.mkdirSync(bareGroupDir, { recursive: true })
fs.mkdirSync(singleFileDir, { recursive: true })
fs.mkdirSync(path.join(nestedSliceEntityDir, "components/form"), { recursive: true })

fs.writeFileSync(path.join(validEntityDir, "index.ts"), "export { Button } from './button'\n")
fs.writeFileSync(path.join(validEntityDir, "button.tsx"), "export const Button = () => null\n")
fs.writeFileSync(path.join(validEntityDir, "button.module.css"), ".root {}\n")

fs.writeFileSync(path.join(bareGroupDir, "user-card.tsx"), "export const UserCard = () => null\n")

fs.writeFileSync(path.join(singleFileDir, "index.ts"), "export { Badge } from './badge'\n")
fs.writeFileSync(path.join(singleFileDir, "badge.tsx"), "export const Badge = () => null\n")

fs.writeFileSync(
  path.join(nestedSliceEntityDir, "index.ts"),
  "export { Overlays } from './overlays'\n",
)
fs.writeFileSync(
  path.join(nestedSliceEntityDir, "overlays.tsx"),
  "export const Overlays = () => null\n",
)

afterAll(() => {
  fs.rmSync(tmpRoot, { recursive: true, force: true })
})

createRuleTester().run("slice-structure", sliceStructureRule, {
  valid: [
    {
      name: "Should allow valid slices in common/",
      filename: "/repo/src/common/lib/date.ts",
      code: 'export const formatDate = () => ""',
    },
    {
      name: "Should allow common/types/ in common",
      filename: "/repo/src/common/types/vite-env.d.ts",
      code: "export type Brand = string",
    },
    {
      name: "Should allow valid slice inside route _/",
      filename: "/repo/src/routes/(catalog)/_/constants/product-sort.ts",
      code: 'export const ProductSort = { DEFAULT: "default" } as const',
    },
    {
      name: "Should identify a transit family without shared internals from a child index",
      filename: source("routes/_/modules/oauth/google/index.ts"),
      code: "export { login } from './lib/login'",
    },
    {
      name: "Should detect transit entries with shared internals on disk",
      filename: source("routes/_/modules/providers/google/lib/login.ts"),
      code: "export const login = () => null",
    },
    {
      name: "Should allow multi-file entity folder with index.ts on disk",
      filename: path.join(validEntityDir, "index.ts"),
      code: "export { Button } from './button'",
    },
    {
      name: "Should allow entity folder with nested slice directory",
      filename: path.join(nestedSliceEntityDir, "index.ts"),
      code: "export { Overlays } from './overlays'",
    },
    {
      name: "Should skip src/api/ URL segments",
      filename: "/repo/src/api/products/index.ts",
      code: "export const getProducts = () => null",
    },
    {
      name: "Should allow three levels of nested components with hooks/ in react mode",
      options: ["react"],
      filename:
        "/repo/src/routes/_/components/overlays/components/form/components/select/hooks/use-select.ts",
      code: "export const useSelect = () => null",
    },
  ],
  invalid: [
    {
      name: "Should reject legacy top-level src/modules/ directory",
      filename: "/repo/src/modules/cart/index.ts",
      code: "export {}",
      errors: [{ messageId: "legacyModulesDirectory" }],
    },
    {
      name: "Should reject single-file module without index.ts folder",
      filename: "/repo/src/routes/shop/_/modules/cart.ts",
      code: "export {}",
      errors: [{ messageId: "missingModuleIndex" }],
    },
    {
      name: "Should require a root index for a module with only slices",
      filename: source("routes/_/modules/incomplete/components/button.tsx"),
      code: "export const Button = () => null",
      errors: [{ messageId: "missingModuleIndex" }],
    },
    {
      name: "Should reject transit family sibling without an index",
      filename: source("routes/_/modules/oauth/github/lib/token.ts"),
      code: "export const getToken = () => null",
      errors: [{ messageId: "invalidTransitEntry" }],
    },
    {
      name: "Should reject public provider directories inside a regular module",
      filename: source("routes/_/modules/mixed/google/index.ts"),
      code: "export const login = () => null",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "Should reject invalid nested slice inside a transit entry",
      filename: source("routes/_/modules/oauth/google/helpers/login.ts"),
      code: "export const login = () => null",
      errors: [
        {
          messageId: "invalidSliceName",
          data: {
            slice: "helpers",
            container: "src/routes/_/modules/oauth/google",
            extra: ", modules",
          },
        },
      ],
    },
    {
      name: "Should reject invalid slice name helpers/ in module",
      filename: "/repo/src/routes/_/modules/products/helpers/price.ts",
      code: 'export const formatPrice = () => ""',
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "Should reject common/ui/ slice",
      filename: "/repo/src/common/ui/button.tsx",
      code: "export const Button = () => null",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "Should reject types/ slice outside common/",
      filename: "/repo/src/routes/_/modules/products/types/product.ts",
      code: "export type Product = { id: number }",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "Should reject invalid nested slice inside a nested component",
      filename:
        "/repo/src/routes/_/modules/cart/components/form/components/select/helpers/options.ts",
      code: "export const options = []",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "Should reject utils.ts dump filename inside lib/",
      filename: "/repo/src/common/lib/utils.ts",
      code: "export const noop = () => {}",
      errors: [{ messageId: "forbiddenDumpFilename" }],
    },
    {
      name: "Should reject constants.ts dump filename inside constants/",
      filename: "/repo/src/routes/(catalog)/_/constants/constants.ts",
      code: "export const LIMIT = 10",
      errors: [{ messageId: "forbiddenDumpFilename" }],
    },
    {
      name: "Should reject dump file inside a nested component lib/",
      filename: "/repo/src/common/components/select/lib/utils.ts",
      code: "export const options = []",
      errors: [{ messageId: "forbiddenDumpFilename" }],
    },
    {
      name: "Should reject bare grouping folder without index.ts on disk",
      filename: path.join(bareGroupDir, "user-card.tsx"),
      code: "export const UserCard = () => null",
      errors: [{ messageId: "missingEntityIndex" }],
    },
    {
      name: "Should reject nested component directory without index.ts",
      filename: path.join(nestedSliceEntityDir, "components/form/form.tsx"),
      code: "export const Form = () => null",
      errors: [{ messageId: "missingEntityIndex" }],
    },
    {
      name: "Should reject single-file entity wrapped in folder with index.ts",
      filename: path.join(singleFileDir, "index.ts"),
      code: "export { Badge } from './badge'",
      errors: [{ messageId: "unnecessaryEntityFolder" }],
    },
    {
      name: "Should reject hooks/ slice in SvelteKit mode",
      filename: "/repo/src/routes/_/hooks/use-device.ts",
      options: ["sveltekit"],
      code: "export {}",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "Should reject utils.svelte.ts dump filename in SvelteKit mode",
      filename: "/repo/src/routes/_/lib/utils.svelte.ts",
      options: ["sveltekit"],
      code: "export {}",
      errors: [{ messageId: "forbiddenDumpFilename" }],
    },
  ],
})
