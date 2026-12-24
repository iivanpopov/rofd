import { createRuleTester } from "../../lib/rule-tester"
import { oneComponentPerFileRule } from "./one-component-per-file"

createRuleTester().run("one-component-per-file", oneComponentPerFileRule, {
  valid: [
    {
      name: "Should allow a single exported component",
      code: "export const Button = () => <button />",
    },
    {
      name: "Should allow a single exported compound component namespace",
      code: `
        const ProductCardRoot = () => <article />
        const ProductCardTitle = () => <h2 />

        export const ProductCard = {
          Root: ProductCardRoot,
          Title: ProductCardTitle,
        }
      `,
    },
    {
      name: "Should allow unexported route components passed to createRootRoute",
      code: `
        const RootNotFound = () => <div>Not found</div>
        const RootLayout = () => <main />

        export const Route = createRootRoute({
          component: RootLayout,
          notFoundComponent: RootNotFound,
        })
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject two exported components in one file",
      code: `
        export const Card = () => <div />
        export const CardBadge = () => <span />
      `,
      errors: [{ messageId: "multipleExportedComponents" }],
    },
    {
      name: "Should reject two components exported via named export list",
      code: `
        const Header = () => <header />
        const Footer = () => <footer />
        export { Header, Footer }
      `,
      errors: [{ messageId: "multipleExportedComponents" }],
    },
  ],
})
