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
const ruleTester = createRuleTester()

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "rofd-slice-test-"))
const validEntityDir = path.join(tmpRoot, "src", "common", "components", "button")
const bareGroupDir = path.join(tmpRoot, "src", "common", "components", "cards")
const singleFileDir = path.join(tmpRoot, "src", "common", "components", "badge")
const nestedSliceEntityDir = path.join(tmpRoot, "src", "app", "_", "components", "overlays")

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

ruleTester.run("slice-structure", sliceStructureRule, {
  valid: [
    {
      name: "a child index identifies a family without shared internals",
      filename: source("app/_/modules/oauth/google/index.ts"),
      code: "export { login } from './lib/login'",
    },
    {
      name: "transit entries with a shared core are detected on disk",
      filename: source("app/_/modules/providers/google/lib/login.ts"),
      code: "export const login = () => null",
    },
    {
      name: "three levels of nested components are valid",
      filename:
        "/repo/src/app/_/components/overlays/components/form/components/select/hooks/use-select.ts",
      code: "export const useSelect = () => null",
    },
    {
      name: "valid slices in common/",
      filename: "/repo/src/common/lib/date.ts",
      code: 'export const formatDate = () => ""',
    },
    {
      name: "common/types/ is allowed in common",
      filename: "/repo/src/common/types/vite-env.d.ts",
      code: "export type Brand = string",
    },
    {
      name: "valid slice inside route _/",
      filename: "/repo/src/app/(catalog)/_/constants/product-sort.ts",
      code: 'export const ProductSort = { DEFAULT: "default" } as const',
    },
    {
      name: "multi-file entity folder with index.ts on disk is allowed",
      filename: path.join(validEntityDir, "index.ts"),
      code: "export { Button } from './button'",
    },
    {
      name: "entity folder with nested slice directory is allowed",
      filename: path.join(nestedSliceEntityDir, "index.ts"),
      code: "export { Overlays } from './overlays'",
    },
    {
      name: "src/api/ URL segments are not treated as fractal slices",
      filename: "/repo/src/api/products/index.ts",
      code: "export const getProducts = () => null",
    },
  ],
  invalid: [
    {
      filename: "/repo/src/modules/cart/index.ts",
      code: "export {}",
      errors: [{ messageId: "legacyModulesDirectory" }],
    },
    {
      filename: "/repo/src/app/shop/_/modules/cart.ts",
      code: "export {}",
      errors: [{ messageId: "missingModuleIndex" }],
    },
    {
      name: "a module with only slices needs a root index",
      filename: source("app/_/modules/incomplete/components/button.tsx"),
      code: "export const Button = () => null",
      errors: [{ messageId: "missingModuleIndex" }],
    },
    {
      name: "a family cannot expose a sibling without an index",
      filename: source("app/_/modules/oauth/github/lib/token.ts"),
      code: "export const getToken = () => null",
      errors: [{ messageId: "invalidTransitEntry" }],
    },
    {
      name: "regular modules cannot also declare public provider directories",
      filename: source("app/_/modules/mixed/google/index.ts"),
      code: "export const login = () => null",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "invalid nested slice inside a transit entry",
      filename: source("app/_/modules/oauth/google/helpers/login.ts"),
      code: "export const login = () => null",
      errors: [
        {
          messageId: "invalidSliceName",
          data: {
            slice: "helpers",
            container: "src/app/_/modules/oauth/google",
            extra: ", modules",
          },
        },
      ],
    },
    {
      name: "nested components require an index too",
      filename: path.join(nestedSliceEntityDir, "components/form/form.tsx"),
      code: "export const Form = () => null",
      errors: [{ messageId: "missingEntityIndex" }],
    },
    {
      name: "invalid nested slices are rejected",
      filename: "/repo/src/app/_/modules/cart/components/form/components/select/helpers/options.ts",
      code: "export const options = []",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "dump files inside a component lib are forbidden",
      filename: "/repo/src/common/components/select/lib/utils.ts",
      code: "export const options = []",
      errors: [{ messageId: "forbiddenDumpFilename" }],
    },
    {
      name: "schemas/ slice is forbidden",
      filename: "/repo/src/app/_auth/login/_/schemas/login.ts",
      code: "export const loginSchema = {}",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "helpers/ slice is forbidden",
      filename: "/repo/src/app/_/modules/products/helpers/price.ts",
      code: 'export const formatPrice = () => ""',
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "common/ui/ slice is forbidden (use components/)",
      filename: "/repo/src/common/ui/button.tsx",
      code: "export const Button = () => null",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "types/ slice outside common/ is forbidden",
      filename: "/repo/src/app/_/modules/products/types/product.ts",
      code: "export type Product = { id: number }",
      errors: [{ messageId: "invalidSliceName" }],
    },
    {
      name: "utils.ts dump filename is forbidden inside lib/",
      filename: "/repo/src/common/lib/utils.ts",
      code: "export const noop = () => {}",
      errors: [{ messageId: "forbiddenDumpFilename" }],
    },
    {
      name: "constants.ts dump filename is forbidden inside constants/",
      filename: "/repo/src/app/(catalog)/_/constants/constants.ts",
      code: "export const LIMIT = 10",
      errors: [{ messageId: "forbiddenDumpFilename" }],
    },
    {
      name: "bare grouping folder without index.ts on disk is forbidden",
      filename: path.join(bareGroupDir, "user-card.tsx"),
      code: "export const UserCard = () => null",
      errors: [{ messageId: "missingEntityIndex" }],
    },
    {
      name: "single-file entity wrapped in folder with index.ts is forbidden",
      filename: path.join(singleFileDir, "index.ts"),
      code: "export { Badge } from './badge'",
      errors: [{ messageId: "unnecessaryEntityFolder" }],
    },
  ],
})
