import { createRuleTester } from '../../lib/rule-tester'

import { oneComponentPerFileRule } from './one-component-per-file'

const ruleTester = createRuleTester()

ruleTester.run('one-component-per-file', oneComponentPerFileRule, {
  valid: [
    `
      export const Button = () => <button />
    `,
    `
      const ProductCardRoot = () => <article />
      const ProductCardTitle = () => <h2 />

      export const ProductCard = {
        Root: ProductCardRoot,
        Title: ProductCardTitle,
      }
    `,
    `
      const RootNotFound = () => <div>Not found</div>
      const RootLayout = () => <main />

      export const Route = createRootRoute({
        component: RootLayout,
        notFoundComponent: RootNotFound,
      })
    `,
  ],
  invalid: [
    {
      name: 'two exported components in one file',
      code: `
        export const Card = () => <div />
        export const CardBadge = () => <span />
      `,
      errors: [{ messageId: 'multipleExportedComponents' }],
    },
    {
      name: 'two components exported via named export list',
      code: `
        const Header = () => <header />
        const Footer = () => <footer />
        export { Header, Footer }
      `,
      errors: [{ messageId: 'multipleExportedComponents' }],
    },
  ],
})
