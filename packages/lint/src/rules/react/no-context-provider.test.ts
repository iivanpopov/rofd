import { createRuleTester } from '../../lib/rule-tester'

import { noContextProviderRule } from './no-context-provider'

const ruleTester = createRuleTester()

ruleTester.run('no-context-provider', noContextProviderRule, {
  valid: [
    `
      const ProductCardContext = createContext(null)
      const Root = ({ children }: { children: unknown }) => (
        <ProductCardContext value={null}>{children}</ProductCardContext>
      )
    `,
    `
      const Toaster = ({ children }: { children: unknown }) => (
        <ToastPrimitive.Provider>{children}</ToastPrimitive.Provider>
      )
    `,
    `
      const App = () => <QueryClientProvider client={client}><RouterProvider router={router} /></QueryClientProvider>
    `,
  ],
  invalid: [
    {
      name: 'local createContext variable with .Provider',
      code: `
        const AuthCtx = createContext(null)
        const Root = ({ children }: { children: unknown }) => (
          <AuthCtx.Provider value={null}>{children}</AuthCtx.Provider>
        )
      `,
      output: `
        const AuthCtx = createContext(null)
        const Root = ({ children }: { children: unknown }) => (
          <AuthCtx value={null}>{children}</AuthCtx>
        )
      `,
      errors: [{ messageId: 'noContextProvider' }],
    },
    {
      name: 'imported *Context with .Provider',
      code: `
        const Root = ({ children }: { children: unknown }) => (
          <ProductCardContext.Provider value={product}>{children}</ProductCardContext.Provider>
        )
      `,
      output: `
        const Root = ({ children }: { children: unknown }) => (
          <ProductCardContext value={product}>{children}</ProductCardContext>
        )
      `,
      errors: [{ messageId: 'noContextProvider' }],
    },
  ],
})
