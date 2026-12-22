import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { afterAll } from 'vite-plus/test'

import { createRuleTester } from '../../lib/rule-tester'

import { noBarrelFilesRule } from './no-barrel-files'

const ruleTester = createRuleTester()

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'rofd-barrel-test-'))
const transitModuleDir = path.join(tmpRoot, 'src', 'modules', 'oauth')
fs.mkdirSync(path.join(transitModuleDir, '_'), { recursive: true })
fs.writeFileSync(path.join(transitModuleDir, 'index.ts'), "export * from './google'\n")

afterAll(() => {
  fs.rmSync(tmpRoot, { recursive: true, force: true })
})

ruleTester.run('no-barrel-files', noBarrelFilesRule, {
  valid: [
    {
      name: 'domain module root index.ts is allowed',
      filename: '/repo/src/modules/products/index.ts',
      code: "export { ProductCard } from './components/product-card'",
    },
    {
      name: 'transit family entry index.ts is allowed',
      filename: '/repo/src/modules/oauth/google/index.ts',
      code: "export { googleOAuth } from './lib/google'",
      options: [{ transitModules: ['oauth'] }],
    },
    {
      name: 'multi-file component entity index.ts is allowed',
      filename: '/repo/src/common/components/button/index.ts',
      code: "export { Button } from './button'",
    },
    {
      name: 'TanStack Router route index.tsx is allowed',
      filename: '/repo/src/app/(catalog)/index.tsx',
      code: 'export const Route = {}',
    },
    {
      name: 'TanStack Router root index.tsx is allowed',
      filename: '/repo/src/app/index.tsx',
      code: 'export const Route = {}',
    },
    {
      name: 'API resource root URL index.ts is allowed',
      filename: '/repo/src/api/products/index.ts',
      code: 'export const getProducts = () => null',
    },
  ],
  invalid: [
    {
      name: 'common/index.ts layer barrel is forbidden',
      filename: '/repo/src/common/index.ts',
      code: "export * from './lib/class-name'",
      errors: [{ messageId: 'forbiddenLayerBarrel' }],
    },
    {
      name: 'api/index.ts layer barrel is forbidden',
      filename: '/repo/src/api/index.ts',
      code: "export * from './client'",
      errors: [{ messageId: 'forbiddenLayerBarrel' }],
    },
    {
      name: 'modules/index.ts layer barrel is forbidden',
      filename: '/repo/src/modules/index.ts',
      code: "export * from './auth'",
      errors: [{ messageId: 'forbiddenLayerBarrel' }],
    },
    {
      name: 'internal _/index.ts barrel is forbidden',
      filename: '/repo/src/app/_/index.ts',
      code: "export * from './lib/query'",
      errors: [{ messageId: 'forbiddenInternalBarrel' }],
    },
    {
      name: 'transit family root index.ts is forbidden via option',
      filename: '/repo/src/modules/oauth/index.ts',
      code: "export * from './google'",
      options: [{ transitModules: ['oauth'] }],
      errors: [{ messageId: 'forbiddenTransitBarrel' }],
    },
    {
      name: 'transit family root index.ts is forbidden when _/ exists on disk',
      filename: path.join(transitModuleDir, 'index.ts'),
      code: "export * from './google'",
      errors: [{ messageId: 'forbiddenTransitBarrel' }],
    },
    {
      name: 'common/components/index.ts slice barrel is forbidden',
      filename: '/repo/src/common/components/index.ts',
      code: "export { Button } from './button'",
      errors: [{ messageId: 'forbiddenSliceBarrel' }],
    },
    {
      name: 'module lib/index.ts slice barrel is forbidden',
      filename: '/repo/src/modules/auth/lib/index.ts',
      code: "export * from './session'",
      errors: [{ messageId: 'forbiddenSliceBarrel' }],
    },
    {
      name: 'route _/components/index.ts slice barrel is forbidden',
      filename: '/repo/src/app/(catalog)/_/components/index.ts',
      code: "export { CatalogGrid } from './catalog-grid'",
      errors: [{ messageId: 'forbiddenSliceBarrel' }],
    },
  ],
})
