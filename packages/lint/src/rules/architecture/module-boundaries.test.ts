import { createRuleTester } from '../../lib/rule-tester'

import { moduleBoundariesRule } from './module-boundaries'

const ruleTester = createRuleTester()

ruleTester.run('module-boundaries', moduleBoundariesRule, {
  valid: [
    {
      name: 'app imports module via public index',
      filename: '/repo/src/app/(catalog)/index.tsx',
      code: "import { ProductCard } from '#modules/products'",
    },
    {
      name: 'files inside same module import internal slices freely',
      filename: '/repo/src/modules/auth/hooks/use-auth.ts',
      code: "import { sessionQueryOptions } from '../lib/session'",
    },
    {
      name: 'parent module imports direct child submodule via its index',
      filename: '/repo/src/modules/cart/hooks/use-cart.ts',
      code: "import { Receipt } from '../modules/receipt'",
    },
    {
      name: 'child submodule imports parent module internal file',
      filename: '/repo/src/modules/cart/modules/receipt/lib/format.ts',
      code: "import { formatMoney } from '../../../lib/money'",
    },
    {
      name: 'app imports transit module entry point',
      filename: '/repo/src/app/_auth/login/index.tsx',
      code: "import { googleOAuth } from '#modules/oauth/google'",
      options: [{ transitModules: ['oauth'] }],
    },
    {
      name: 'app imports multi-file component via its public index',
      filename: '/repo/src/app/(catalog)/index.tsx',
      code: "import { Button } from '#common/components/button'",
    },
    {
      name: 'files inside multi-file component import own siblings and nested components via index',
      filename: '/repo/src/app/_/components/overlays/overlays.tsx',
      code: `
        import { DeleteProductModal } from './components/delete-product-modal'
        import { ProductFormModal } from './components/product-form-modal'
      `,
    },
  ],
  invalid: [
    {
      name: 'app cannot deep-import module internals',
      filename: '/repo/src/app/(catalog)/index.tsx',
      code: "import { ProductCard } from '#modules/products/components/product-card'",
      errors: [{ messageId: 'deepModuleImport' }],
    },
    {
      name: 'other module cannot deep-import module internals',
      filename: '/repo/src/modules/products/lib/helper.ts',
      code: "import { getAuthToken } from '#modules/auth/lib/session'",
      errors: [{ messageId: 'deepModuleImport' }],
    },
    {
      name: 'external caller cannot import private submodule directly',
      filename: '/repo/src/app/_authorized/profile/index.tsx',
      code: "import { Receipt } from '#modules/cart/modules/receipt'",
      errors: [{ messageId: 'directSubmoduleImport' }],
    },
    {
      name: 'parent module cannot deep-import inside its own submodule',
      filename: '/repo/src/modules/cart/hooks/use-cart.ts',
      code: "import { formatReceipt } from '../modules/receipt/lib/format'",
      errors: [{ messageId: 'deepSubmoduleImport' }],
    },
    {
      name: 'app cannot deep-import inside a transit module entry',
      filename: '/repo/src/app/_auth/login/index.tsx',
      code: "import { sign } from '#modules/oauth/google/lib/sign'",
      options: [{ transitModules: ['oauth'] }],
      errors: [{ messageId: 'deepTransitImport' }],
    },
    {
      name: 'app cannot deep-import inside a multi-file common component',
      filename: '/repo/src/app/(catalog)/index.tsx',
      code: "import { Button } from '#common/components/button/button'",
      errors: [{ messageId: 'deepSliceEntityImport' }],
    },
    {
      name: 'parent component cannot deep-import inside a multi-file child component',
      filename: '/repo/src/app/_/components/overlays/overlays.tsx',
      code: "import { ProductFormModal } from './components/product-form-modal/product-form-modal'",
      errors: [{ messageId: 'deepSliceEntityImport' }],
    },
  ],
})
