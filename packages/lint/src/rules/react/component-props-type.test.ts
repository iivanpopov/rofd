import { createRuleTester } from '../../lib/rule-tester'

import { componentPropsTypeRule } from './component-props-type'

const ruleTester = createRuleTester()

ruleTester.run('component-props-type', componentPropsTypeRule, {
  valid: [
    `
      export interface ButtonProps {
        label: string
      }
      export const Button = ({ label }: ButtonProps) => <button>{label}</button>
    `,
    `
      export interface UseAuthOptions {
        redirectTo?: string
      }
      export const useAuth = (options: UseAuthOptions) => options
    `,
    `
      const ProductCardRoot = ({ product }: ProductCardRootProps) => <article>{product}</article>
    `,
  ],
  invalid: [
    {
      name: 'inline object props type on component',
      code: 'export const Button = ({ label }: { label: string }) => <button>{label}</button>',
      errors: [{ messageId: 'noInlinePropsType' }],
    },
    {
      name: 'mismatched props type name on component',
      code: `
        interface CardConfig { title: string }
        export const ProductCard = ({ title }: CardConfig) => <div>{title}</div>
      `,
      errors: [{ messageId: 'mismatchedPropsName' }],
    },
    {
      name: 'Props suffix used on hook options parameter',
      code: `
        interface UseAuthProps { redirect?: string }
        export const useAuth = (options: UseAuthProps) => options
      `,
      errors: [{ messageId: 'noPropsOnNonComponent' }, { messageId: 'noPropsOnNonComponent' }],
    },
    {
      name: 'Props suffix used on non-component helper function',
      code: `
        interface FormatDateProps { date: Date }
        export const formatDate = (options: FormatDateProps) => options.date.toISOString()
      `,
      errors: [{ messageId: 'noPropsOnNonComponent' }],
    },
  ],
})
