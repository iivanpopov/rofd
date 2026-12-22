import { createRuleTester } from '../../lib/rule-tester'

import { onlyWhyCommentsRule } from './only-why-comments'

const ruleTester = createRuleTester()

ruleTester.run('only-why-comments', onlyWhyCommentsRule, {
  valid: [
    {
      name: 'line WHY comment is allowed',
      code: `
        // WHY: TanStack Router throws plain redirect objects
        export const guard = () => null
      `,
    },
    {
      name: 'JSX block WHY comment is allowed',
      code: `
        export const View = () => (
          <div>
            {/* WHY: Safari needs explicit wrapper for sticky clipping */}
            <span />
          </div>
        )
      `,
    },
    {
      name: 'TypeScript and linter directives are allowed',
      code: `
        /// <reference types="vite/client" />
        // @ts-expect-error testing invalid input
        // oxlint-disable-next-line no-explicit-any
        export const x = 1
      `,
    },
  ],
  invalid: [
    {
      name: 'ordinary line comment is forbidden',
      code: `
        // fetch user data
        export const fetchUser = () => null
      `,
      errors: [{ messageId: 'onlyWhyComment' }],
    },
    {
      name: 'JSDoc comment is forbidden',
      code: `
        /** Formats a date string */
        export const formatDate = () => ''
      `,
      errors: [{ messageId: 'onlyWhyComment' }],
    },
    {
      name: 'block comment without WHY is forbidden',
      code: `
        /* temporary workaround */
        export const value = 1
      `,
      errors: [{ messageId: 'onlyWhyComment' }],
    },
    {
      name: 'JSX comment without WHY is forbidden',
      code: `
        export const View = () => (
          <div>
            {/* header section */}
            <header />
          </div>
        )
      `,
      errors: [{ messageId: 'onlyWhyComment' }],
    },
    {
      name: 'empty WHY comment without reason is forbidden',
      code: `
        // WHY:
        export const value = 1
      `,
      errors: [{ messageId: 'onlyWhyComment' }],
    },
  ],
})
