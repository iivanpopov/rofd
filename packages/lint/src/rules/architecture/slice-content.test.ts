import { createRuleTester } from "../../lib/rule-tester"
import { sliceContentRule } from "./slice-content"

createRuleTester().run("slice-content", sliceContentRule, {
  valid: [
    {
      name: "Should allow static constants, view maps, enums, and types in constants/",
      filename: "/repo/src/routes/_/constants/site.ts",
      code: `
        export const APP_NAME = "Kanjou"
        export const OrderStatus = { OPEN: "open" } as const
        export const STATUS_VIEW = { open: { icon: CheckIcon, label: "open" } }
        export type SiteKey = string
      `,
    },
    {
      name: "Should not infer React hooks from use prefixes in core mode",
      filename: "/repo/src/common/lib/session.svelte.ts",
      code: "export const useSession = () => true",
    },
    {
      name: "Should allow Svelte component in components/ slice",
      filename: "/repo/src/routes/_/components/device.svelte",
      options: ["sveltekit"],
      code: "let { id } = $props()",
    },
    {
      name: "Should allow Svelte rune state class in lib/ slice",
      filename: "/repo/src/routes/(protected)/_/modules/devices/lib/device.svelte.ts",
      options: ["sveltekit"],
      code: 'export class DeviceDraft { name = $state("") }',
    },
  ],
  invalid: [
    {
      name: "Should reject function exported from constants/",
      filename: "/repo/src/routes/_/constants/site.ts",
      code: "export const getSiteUrl = () => 'https://example.com'",
      errors: [{ messageId: "invalidConstantsExport" }],
    },
    {
      name: "Should reject runtime instance exported from constants/",
      filename: "/repo/src/routes/_/constants/query.ts",
      code: "export const queryClient = new QueryClient()",
      errors: [{ messageId: "invalidConstantsExport" }],
    },
    {
      name: "Should reject Svelte component file placed inside lib/",
      filename: "/repo/src/routes/_/lib/device.svelte",
      options: ["sveltekit"],
      code: "export {}",
      errors: [{ messageId: "misplacedComponent" }],
    },
  ],
})
