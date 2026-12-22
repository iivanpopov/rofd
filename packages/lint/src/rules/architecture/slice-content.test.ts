import { createRuleTester } from "../../lib/rule-tester"
import { sliceContentRule } from "./slice-content"

const ruleTester = createRuleTester()

ruleTester.run("slice-content", sliceContentRule, {
  valid: [
    {
      name: "static constants, view maps, and enums in constants/",
      filename: "/repo/src/app/_/constants/site.ts",
      code: `
        export const APP_NAME = "Kanjou"
        export const OrderStatus = { OPEN: "open" } as const
        export const STATUS_VIEW = { open: { icon: CheckIcon, label: "open" } }
        export type SiteKey = string
      `,
    },
    {
      name: "hooks in hooks/ with private local helper and constant",
      filename: "/repo/src/common/hooks/use-debounce.ts",
      code: `
        const DEFAULT_DELAY = 300
        const clamp = (value: number) => Math.max(0, value)
        export const useDebounce = (value: string) => value + clamp(DEFAULT_DELAY)
      `,
    },
    {
      name: "React component and compound namespace in components/",
      filename: "/repo/src/common/components/select.tsx",
      code: `
        const PAGE_SIZE = 10
        const Root = () => <div data-size={PAGE_SIZE} />
        const Trigger = () => <button />
        export const Select = { Root, Trigger }
      `,
    },
    {
      name: "functions, schemas, contexts, and runtime instances in lib/",
      filename: "/repo/src/app/_/lib/query.ts",
      code: `
        export const createConfig = () => ({ title: "Kanjou" })
        export const queryClient = new QueryClient()
        export const AuthContext = createContext(null)
        export const UserSchema = v.object({})
      `,
    },
    {
      name: "index.ts public entry point may re-export mixed items",
      filename: "/repo/src/app/_/modules/auth/index.ts",
      code: `
        export { useAuth } from "./hooks/use-auth"
        export { AuthCard } from "./components/auth-card"
      `,
    },
    {
      name: "nested lib/ inside components/ is checked as lib/",
      filename: "/repo/src/common/components/table/lib/sort.ts",
      code: "export const sortRows = (rows: string[]) => rows",
    },
  ],
  invalid: [
    {
      name: "function exported from constants/",
      filename: "/repo/src/app/_/constants/site.ts",
      code: "export const getSiteUrl = () => 'https://example.com'",
      errors: [{ messageId: "invalidConstantsExport" }],
    },
    {
      name: "runtime instance exported from constants/",
      filename: "/repo/src/app/_/constants/query.ts",
      code: "export const queryClient = new QueryClient()",
      errors: [{ messageId: "invalidConstantsExport" }],
    },
    {
      name: "non-hook function exported from hooks/",
      filename: "/repo/src/common/hooks/use-debounce.ts",
      code: "export const formatDelay = (ms: number) => `${ms}ms`",
      errors: [{ messageId: "invalidHooksExport" }],
    },
    {
      name: "helper function exported from components/",
      filename: "/repo/src/common/components/button.tsx",
      code: `
        export const Button = () => <button />
        export const formatLabel = (text: string) => text.trim()
      `,
      errors: [{ messageId: "invalidComponentsExport" }],
    },
    {
      name: "hook exported from components/",
      filename: "/repo/src/common/components/button.tsx",
      code: `
        export const Button = () => <button />
        export const useButtonState = () => true
      `,
      errors: [{ messageId: "invalidComponentsExport" }],
    },
    {
      name: "hook exported from lib/",
      filename: "/repo/src/common/lib/auth.ts",
      code: "export const useAuth = () => null",
      errors: [{ messageId: "invalidLibExport" }],
    },
    {
      name: "React component exported from lib/",
      filename: "/repo/src/common/lib/badge.tsx",
      code: "export const StatusBadge = () => <span />",
      errors: [{ messageId: "invalidLibExport" }, { messageId: "jsxInLib" }],
    },
    {
      name: "camelCase helper returning JSX in lib/",
      filename: "/repo/src/app/_/lib/base-options.tsx",
      code: "export const baseOptions = () => ({ nav: { title: <span>Kanjou</span> } })",
      errors: [{ messageId: "jsxInLib" }],
    },
  ],
})
