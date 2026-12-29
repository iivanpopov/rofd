import { createRuleTester } from "../../lib/rule-tester"
import { internalVisibilityRule } from "./internal-visibility"

createRuleTester().run("internal-visibility", internalVisibilityRule, {
  valid: [
    {
      name: "Should allow common/components sibling to access common/components/_/",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import { mergeClassName } from '../_/class-name'",
    },
    {
      name: "Should allow api endpoint to access src/api/_/client",
      filename: "/repo/src/api/products/category/$slug.ts",
      code: "import { apiClient } from '../../_/client'",
    },
    {
      name: "Should allow transit module entry to access family _/",
      filename: "/repo/src/routes/_/modules/oauth/google/index.ts",
      code: "import { parseToken } from '../_/token'",
    },
    {
      name: "Should allow route to access root routes/_/",
      filename: "/repo/src/routes/_authorized/profile/index.tsx",
      code: "import { overlays } from '#routes/_/lib/overlays'",
    },
    {
      name: "Should allow child route to access parent route branch _/",
      filename: "/repo/src/routes/_authorized/profile/index.tsx",
      code: "import { guard } from '../_/lib/guard'",
    },
    {
      name: "Should allow src root file to access root routes/_/ via alias",
      filename: "/repo/src/main.tsx",
      code: "import { createQueryClient } from '#routes/_/lib/query'",
    },
    {
      name: "Should allow src root file to access root routes/_/ via relative path",
      filename: "/repo/src/bootstrap.mts",
      code: "import './routes/_/lib/query'",
    },
    {
      name: "Should allow SvelteKit hooks.client.ts to access root routes/_/",
      filename: "/repo/src/hooks.client.ts",
      code: "import '#routes/_/constants/session.ts'",
    },
    {
      name: "Should allow branch-local module to access same owner and ancestor _/",
      filename:
        "/repo/src/routes/(protected)/$workspaceId/_/modules/policy/components/policy-form.tsx",
      code: `
        import { TreeRow } from '../../../components/tree-row'
        import { lifted } from '../../../../../_/lib/lifted'
        import { overlays } from '#routes/_/lib/overlays'
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject common/hooks importing common/components/_/",
      filename: "/repo/src/common/hooks/use-debounce.ts",
      code: "import { mergeClassName } from '#common/components/_/class-name'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject route importing src/api/_/client",
      filename: "/repo/src/routes/(catalog)/index.tsx",
      code: "import { apiClient } from '#api/_/client'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject another module importing oauth/_/",
      filename: "/repo/src/routes/_/modules/auth/lib/session.ts",
      code: "import { parseToken } from '#routes/_/modules/oauth/_/token'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject sibling route branch importing another branch _/",
      filename: "/repo/src/routes/_authorized/profile/index.tsx",
      code: "import { useLoginForm } from '#routes/_auth/login/_/hooks/use-login-form'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject parent route importing child route _/",
      filename: "/repo/src/routes/_auth/route.tsx",
      code: "import { useLoginForm } from './login/_/hooks/use-login-form'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject sibling route importing another branch local _/modules/",
      filename: "/repo/src/routes/admin/index.tsx",
      code: "import '#routes/shop/_/modules/cart'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject root module importing a route branch local _/modules/",
      filename: "/repo/src/routes/_/modules/orders/index.ts",
      code: "import '#routes/shop/_/modules/cart'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject src root file importing route-private _/",
      filename: "/repo/src/main.tsx",
      code: "import { useLoginForm } from '#routes/_auth/login/_/hooks/use-login-form'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject src root file importing API internals",
      filename: "/repo/src/client.tsx",
      code: "import '#api/_/client'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject src root file importing another project routes/_/",
      filename: "/repo/src/router.tsx",
      code: "import '../../other/src/routes/_/lib/query'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject src root file importing reserved-name route internals",
      filename: "/repo/src/router.tsx",
      code: "import '#routes/test/_/lib/query'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject nested files outside known layers importing routes/_/",
      filename: "/repo/src/runtime/router.tsx",
      code: "import '#routes/_/lib/query'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject nested file with entry name importing routes/_/",
      filename: "/repo/src/common/lib/router.tsx",
      code: "import '#routes/_/lib/query'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject route importing another app routes/_/ via relative path",
      filename: "/repo/web/src/routes/+page.ts",
      code: "import '../../../desktop/src/routes/_/lib/session.ts'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject SvelteKit route importing sibling branch _/",
      filename: "/repo/src/routes/(protected)/devices/[deviceId=integer]/+page.ts",
      code: "import '#routes/auth/_/lib/oauth'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject branch-local module importing child or prefix-colliding branch _/",
      filename:
        "/repo/src/routes/(protected)/$workspaceId/_/modules/policy/components/policy-form.tsx",
      code: `
        import '#routes/(protected)/$workspaceId/schedules/_/lib/secret'
        import '#routes/(protected)/$workspaceId-copy/_/lib/copy'
      `,
      errors: [{ messageId: "forbiddenInternalImport" }, { messageId: "forbiddenInternalImport" }],
    },
    {
      name: "Should reject module lifted to root accessing former owner branch _/",
      filename: "/repo/src/routes/_/modules/lifted/lib/read.ts",
      code: "import '#routes/(protected)/[workspaceId]/_/lib/old-only.ts'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
  ],
})
