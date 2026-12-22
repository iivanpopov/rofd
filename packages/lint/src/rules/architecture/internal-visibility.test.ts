import { createRuleTester } from '../../lib/rule-tester'

import { internalVisibilityRule } from './internal-visibility'

const ruleTester = createRuleTester()

ruleTester.run('internal-visibility', internalVisibilityRule, {
  valid: [
    {
      name: 'common/components sibling accesses common/components/_/',
      filename: '/repo/src/common/components/button/button.tsx',
      code: "import { mergeClassName } from '../_/class-name'",
    },
    {
      name: 'api endpoint accesses src/api/_/client',
      filename: '/repo/src/api/products/category/$slug.ts',
      code: "import { apiClient } from '../../_/client'",
    },
    {
      name: 'transit module entry accesses family _/',
      filename: '/repo/src/modules/oauth/google/index.ts',
      code: "import { parseToken } from '../_/token'",
    },
    {
      name: 'app route accesses app/_/',
      filename: '/repo/src/app/_authorized/profile/index.tsx',
      code: "import { overlays } from '#app/_/lib/overlays'",
    },
    {
      name: 'child route accesses parent route branch _/',
      filename: '/repo/src/app/_authorized/profile/index.tsx',
      code: "import { guard } from '../_/lib/guard'",
    },
    {
      name: 'main.tsx entry accesses app/_/',
      filename: '/repo/src/main.tsx',
      code: "import { createQueryClient } from '#app/_/lib/query'",
    },
  ],
  invalid: [
    {
      name: 'common/hooks cannot access common/components/_/',
      filename: '/repo/src/common/hooks/use-debounce.ts',
      code: "import { mergeClassName } from '#common/components/_/class-name'",
      errors: [{ messageId: 'forbiddenInternalImport' }],
    },
    {
      name: 'app cannot access src/api/_/client',
      filename: '/repo/src/app/(catalog)/index.tsx',
      code: "import { apiClient } from '#api/_/client'",
      errors: [{ messageId: 'forbiddenInternalImport' }],
    },
    {
      name: 'other module cannot access oauth/_/',
      filename: '/repo/src/modules/auth/lib/session.ts',
      code: "import { parseToken } from '#modules/oauth/_/token'",
      errors: [{ messageId: 'forbiddenInternalImport' }],
    },
    {
      name: 'sibling route branch cannot access another branch _/',
      filename: '/repo/src/app/_authorized/profile/index.tsx',
      code: "import { useLoginForm } from '#app/_auth/login/_/hooks/use-login-form'",
      errors: [{ messageId: 'forbiddenInternalImport' }],
    },
    {
      name: 'parent route cannot access child route _/',
      filename: '/repo/src/app/_auth/route.tsx',
      code: "import { useLoginForm } from './login/_/hooks/use-login-form'",
      errors: [{ messageId: 'forbiddenInternalImport' }],
    },
    {
      name: 'main.tsx cannot access route-private _/',
      filename: '/repo/src/main.tsx',
      code: "import { useLoginForm } from '#app/_auth/login/_/hooks/use-login-form'",
      errors: [{ messageId: 'forbiddenInternalImport' }],
    },
  ],
})
