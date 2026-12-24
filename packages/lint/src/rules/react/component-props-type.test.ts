import { createRuleTester } from "../../lib/rule-tester"
import { componentPropsTypeRule } from "./component-props-type"

createRuleTester().run("component-props-type", componentPropsTypeRule, {
  valid: [
    {
      name: "Should allow matching <ComponentName>Props interface",
      code: `
        export interface ButtonProps {
          label: string
        }
        export const Button = ({ label }: ButtonProps) => <button>{label}</button>
      `,
    },
    {
      name: "Should allow Options suffix on hook parameter type",
      code: `
        export interface UseAuthOptions {
          redirectTo?: string
        }
        export const useAuth = (options: UseAuthOptions) => options
      `,
    },
    {
      name: "Should allow externally declared matching <ComponentName>Props type",
      code: `
        const ProductCardRoot = ({ product }: ProductCardRootProps) => <article>{product}</article>
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject inline object props type on component",
      code: "export const Button = ({ label }: { label: string }) => <button>{label}</button>",
      errors: [{ messageId: "noInlinePropsType" }],
    },
    {
      name: "Should reject mismatched props type name on component",
      code: `
        interface CardConfig { title: string }
        export const ProductCard = ({ title }: CardConfig) => <div>{title}</div>
      `,
      errors: [{ messageId: "mismatchedPropsName" }],
    },
    {
      name: "Should reject Props suffix on hook options parameter",
      code: `
        interface UseAuthProps { redirect?: string }
        export const useAuth = (options: UseAuthProps) => options
      `,
      errors: [{ messageId: "noPropsOnNonComponent" }, { messageId: "noPropsOnNonComponent" }],
    },
    {
      name: "Should reject Props suffix on non-component helper function",
      code: `
        interface FormatDateProps { date: Date }
        export const formatDate = (options: FormatDateProps) => options.date.toISOString()
      `,
      errors: [{ messageId: "noPropsOnNonComponent" }],
    },
  ],
})
