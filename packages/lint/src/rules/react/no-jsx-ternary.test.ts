import { createRuleTester } from '../../lib/rule-tester'

import { noJsxTernaryRule } from './no-jsx-ternary'

const ruleTester = createRuleTester()

ruleTester.run('no-jsx-ternary', noJsxTernaryRule, {
  valid: [
    `
      const View = ({ isOpen }: ViewProps) => (
        <div data-open={isOpen ? '' : undefined} className={isOpen ? 'a' : 'b'}>
          {isOpen && <Panel />}
          {!isOpen && <Placeholder />}
        </div>
      )
    `,
  ],
  invalid: [
    {
      name: 'ternary inside JSXElement children',
      code: 'const View = ({ isOpen }: ViewProps) => <div>{isOpen ? <Panel /> : <Placeholder />}</div>',
      errors: [{ messageId: 'noJsxTernary' }],
    },
    {
      name: 'ternary inside JSXFragment children',
      code: 'const View = ({ isOpen }: ViewProps) => <>{isOpen ? <A /> : <B />}</>',
      errors: [{ messageId: 'noJsxTernary' }],
    },
  ],
})
