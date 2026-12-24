import { createRuleTester } from "../../lib/rule-tester"
import { onlyWhyCommentsRule } from "./only-why-comments"

createRuleTester().run("only-why-comments", onlyWhyCommentsRule, {
  valid: [
    {
      name: "Should allow line WHY comment",
      code: `
        // WHY: TanStack Router throws plain redirect objects
        export const guard = () => null
      `,
    },
    {
      name: "Should allow JSX block WHY comment",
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
      name: "Should allow TypeScript and linter directives",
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
      name: "Should reject ordinary line comment",
      code: `
        // fetch user data
        export const fetchUser = () => null
      `,
      errors: [{ messageId: "onlyWhyComment" }],
    },
    {
      name: "Should reject JSDoc comment",
      code: `
        /** Formats a date string */
        export const formatDate = () => ''
      `,
      errors: [{ messageId: "onlyWhyComment" }],
    },
    {
      name: "Should reject block comment without WHY",
      code: `
        /* temporary workaround */
        export const value = 1
      `,
      errors: [{ messageId: "onlyWhyComment" }],
    },
    {
      name: "Should reject JSX comment without WHY",
      code: `
        export const View = () => (
          <div>
            {/* header section */}
            <header />
          </div>
        )
      `,
      errors: [{ messageId: "onlyWhyComment" }],
    },
    {
      name: "Should reject empty WHY comment without reason",
      code: `
        // WHY:
        export const value = 1
      `,
      errors: [{ messageId: "onlyWhyComment" }],
    },
  ],
})
