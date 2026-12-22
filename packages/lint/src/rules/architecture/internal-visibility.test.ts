import { createRuleTester } from "../../lib/rule-tester"
import { internalVisibilityRule } from "./internal-visibility"

const ruleTester = createRuleTester()

ruleTester.run("internal-visibility", internalVisibilityRule, {
  valid: [
    {
      name: "an arbitrary file directly under src can access app infrastructure by relative path",
      filename: "/repo/src/bootstrap.mts",
      code: "import './app/_/lib/query'",
    },
    {
      name: "router.tsx can access app infrastructure without configuration",
      filename: "/repo/src/router.tsx",
      code: "import '#app/_/lib/query'",
    },
    {
      name: "common/components sibling accesses common/components/_/",
      filename: "/repo/src/common/components/button/button.tsx",
      code: "import { mergeClassName } from '../_/class-name'",
    },
    {
      name: "api endpoint accesses src/api/_/client",
      filename: "/repo/src/api/products/category/$slug.ts",
      code: "import { apiClient } from '../../_/client'",
    },
    {
      name: "transit module entry accesses family _/",
      filename: "/repo/src/app/_/modules/oauth/google/index.ts",
      code: "import { parseToken } from '../_/token'",
    },
    {
      name: "app route accesses app/_/",
      filename: "/repo/src/app/_authorized/profile/index.tsx",
      code: "import { overlays } from '#app/_/lib/overlays'",
    },
    {
      name: "child route accesses parent route branch _/",
      filename: "/repo/src/app/_authorized/profile/index.tsx",
      code: "import { guard } from '../_/lib/guard'",
    },
    {
      name: "main.tsx entry accesses app/_/",
      filename: "/repo/src/main.tsx",
      code: "import { createQueryClient } from '#app/_/lib/query'",
    },
  ],
  invalid: [
    {
      filename: "/repo/src/app/admin/index.tsx",
      code: "import '#app/shop/_/modules/cart'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      filename: "/repo/src/app/_/modules/orders/index.ts",
      code: "import '#app/shop/_/modules/cart'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      filename: "/repo/src/router.tsx",
      code: "import '#app/shop/_/modules/cart'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "nested files outside the known layers have no root exception",
      filename: "/repo/src/runtime/router.tsx",
      code: "import '#app/_/lib/query'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "files directly under src cannot import API internals",
      filename: "/repo/src/client.tsx",
      code: "import '#api/_/client'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "root files cannot access a different project's app internals",
      filename: "/repo/src/router.tsx",
      code: "import '../../other/src/app/_/lib/query'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "root files cannot access route internals",
      filename: "/repo/src/router.tsx",
      code: "import '#app/test/_/lib/query'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "a nested file with the entry name has no exception",
      filename: "/repo/src/common/lib/router.tsx",
      code: "import '#app/_/lib/query'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "common/hooks cannot access common/components/_/",
      filename: "/repo/src/common/hooks/use-debounce.ts",
      code: "import { mergeClassName } from '#common/components/_/class-name'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "app cannot access src/api/_/client",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: "import { apiClient } from '#api/_/client'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "other module cannot access oauth/_/",
      filename: "/repo/src/app/_/modules/auth/lib/session.ts",
      code: "import { parseToken } from '#app/_/modules/oauth/_/token'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "sibling route branch cannot access another branch _/",
      filename: "/repo/src/app/_authorized/profile/index.tsx",
      code: "import { useLoginForm } from '#app/_auth/login/_/hooks/use-login-form'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "parent route cannot access child route _/",
      filename: "/repo/src/app/_auth/route.tsx",
      code: "import { useLoginForm } from './login/_/hooks/use-login-form'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
    {
      name: "main.tsx cannot access route-private _/",
      filename: "/repo/src/main.tsx",
      code: "import { useLoginForm } from '#app/_auth/login/_/hooks/use-login-form'",
      errors: [{ messageId: "forbiddenInternalImport" }],
    },
  ],
})
