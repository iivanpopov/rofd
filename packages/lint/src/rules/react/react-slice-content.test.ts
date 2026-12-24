import { createRuleTester } from "../../lib/rule-tester"
import { reactSliceContentRule } from "./react-slice-content"

createRuleTester().run("react-slice-content", reactSliceContentRule, {
  valid: [
    {
      name: "Should allow hooks in hooks/ with private local helper and constant",
      filename: "/repo/src/common/hooks/use-debounce.ts",
      code: `
        const DEFAULT_DELAY = 300
        const clamp = (value: number) => Math.max(0, value)
        export const useDebounce = (value: string) => value + clamp(DEFAULT_DELAY)
      `,
    },
    {
      name: "Should allow React component and compound namespace in components/",
      filename: "/repo/src/common/components/select.tsx",
      code: `
        const PAGE_SIZE = 10
        const Root = () => <div data-size={PAGE_SIZE} />
        const Trigger = () => <button />
        export const Select = { Root, Trigger }
      `,
    },
    {
      name: "Should allow functions, schemas, contexts, and runtime instances in lib/",
      filename: "/repo/src/routes/_/lib/query.ts",
      code: `
        export const createConfig = () => ({ title: "Kanjou" })
        export const queryClient = new QueryClient()
        export const AuthContext = createContext(null)
        export const UserSchema = v.object({})
      `,
    },
    {
      name: "Should allow mixed re-exports in module index.ts",
      filename: "/repo/src/routes/_/modules/auth/index.ts",
      code: `
        export { useAuth } from "./hooks/use-auth"
        export { AuthCard } from "./components/auth-card"
      `,
    },
    {
      name: "Should evaluate nested lib/ inside components/ as lib/",
      filename: "/repo/src/common/components/table/lib/sort.ts",
      code: "export const sortRows = (rows: string[]) => rows",
    },
  ],
  invalid: [
    {
      name: "Should reject non-hook function exported from hooks/",
      filename: "/repo/src/common/hooks/use-debounce.ts",
      // oxlint-disable-next-line no-template-curly-in-string
      code: "export const formatDelay = (ms: number) => `${ms}ms`",
      errors: [{ messageId: "invalidHooksExport" }],
    },
    {
      name: "Should reject helper function exported from components/",
      filename: "/repo/src/common/components/button.tsx",
      code: `
        export const Button = () => <button />
        export const formatLabel = (text: string) => text.trim()
      `,
      errors: [{ messageId: "invalidComponentsExport" }],
    },
    {
      name: "Should reject hook exported from components/",
      filename: "/repo/src/common/components/button.tsx",
      code: `
        export const Button = () => <button />
        export const useButtonState = () => true
      `,
      errors: [{ messageId: "invalidComponentsExport" }],
    },
    {
      name: "Should reject hook exported from lib/",
      filename: "/repo/src/common/lib/auth.ts",
      code: "export const useAuth = () => null",
      errors: [{ messageId: "invalidLibExport" }],
    },
    {
      name: "Should reject React component exported from lib/",
      filename: "/repo/src/common/lib/badge.tsx",
      code: "export const StatusBadge = () => <span />",
      errors: [{ messageId: "invalidLibExport" }, { messageId: "jsxInLib" }],
    },
    {
      name: "Should reject camelCase helper returning JSX in lib/",
      filename: "/repo/src/routes/_/lib/base-options.tsx",
      code: "export const baseOptions = () => ({ nav: { title: <span>Kanjou</span> } })",
      errors: [{ messageId: "jsxInLib" }],
    },
  ],
})
