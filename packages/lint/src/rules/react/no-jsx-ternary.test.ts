import { createRuleTester } from "../../lib/rule-tester"
import { noJsxTernaryRule } from "./no-jsx-ternary"

createRuleTester().run("no-jsx-ternary", noJsxTernaryRule, {
  valid: [
    {
      name: "Should allow logical && rendering in children and ternaries in attributes",
      code: `
        const View = ({ isOpen }: ViewProps) => (
          <div data-open={isOpen ? '' : undefined} className={isOpen ? 'a' : 'b'}>
            {isOpen && <Panel />}
            {!isOpen && <Placeholder />}
          </div>
        )
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject ternary inside JSXElement children",
      code: "const View = ({ isOpen }: ViewProps) => <div>{isOpen ? <Panel /> : <Placeholder />}</div>",
      errors: [{ messageId: "noJsxTernary" }],
    },
    {
      name: "Should reject ternary inside JSXFragment children",
      code: "const View = ({ isOpen }: ViewProps) => <>{isOpen ? <A /> : <B />}</>",
      errors: [{ messageId: "noJsxTernary" }],
    },
  ],
})
