import { createRuleTester } from "../../lib/rule-tester"
import { noContextProviderRule } from "./no-context-provider"

createRuleTester().run("no-context-provider", noContextProviderRule, {
  valid: [
    {
      name: "Should allow direct React 19 Context component usage",
      code: `
        const ProductCardContext = createContext(null)
        const Root = ({ children }: { children: unknown }) => (
          <ProductCardContext value={null}>{children}</ProductCardContext>
        )
      `,
    },
    {
      name: "Should allow third-party *Primitive.Provider components",
      code: `
        const Toaster = ({ children }: { children: unknown }) => (
          <ToastPrimitive.Provider>{children}</ToastPrimitive.Provider>
        )
      `,
    },
    {
      name: "Should allow non-context *Provider components",
      code: `
        const App = () => <QueryClientProvider client={client}><RouterProvider router={router} /></QueryClientProvider>
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject and autofix local createContext variable with .Provider",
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
      errors: [{ messageId: "noContextProvider" }],
    },
    {
      name: "Should reject and autofix imported *Context with .Provider",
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
      errors: [{ messageId: "noContextProvider" }],
    },
  ],
})
