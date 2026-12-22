import { architectureRules, rules } from "./index"
import { createModuleFixture, createRouteModuleFixture } from "./lib/module-fixture"
import { createRuleTester } from "./lib/rule-tester"

const source = createModuleFixture(
  "oauth/google/index.ts",
  "oauth/apple/index.ts",
  "oauth/_/lib/token.ts",
  "cart/index.ts",
)
const local = createRouteModuleFixture("(shop)", "cart/index.ts", "oauth/google/index.ts")
const tester = createRuleTester()
for (const [name, rule] of Object.entries(rules)) {
  if (!architectureRules[`rofd/${name}`]) continue
  tester.run(`architecture/${name}`, rule, {
    valid: [
      {
        filename: local("app/(shop)/checkout/index.tsx"),
        code: "import '#app/(shop)/_/modules/cart'",
      },
      {
        filename: local("app/(shop)/_/modules/cart/index.ts"),
        code: "export { total } from './lib/items'",
      },
      {
        filename: local("app/(shop)/_/modules/cart/lib/items.ts"),
        code: "import '#app/_/modules/auth'",
      },
      {
        filename: local("app/(shop)/_/modules/oauth/google/index.ts"),
        code: "export { login } from './lib/login'",
      },
      {
        filename: local("app/(shop)/index.tsx"),
        code: "import '#app/(shop)/_/modules/oauth/google'",
      },
      {
        filename: source("app/_/modules/oauth/google/constants/config.ts"),
        code: "export const CLIENT_ID = 'web'",
      },
      { filename: source("app/_/constants/site.ts"), code: "export const APP_NAME = 'Kanjou'" },
      {
        filename: source("router.tsx"),
        code: "import '#app/_/lib/query'",
      },
      { filename: source("app/test/index.tsx"), code: "import '#app/_/modules/oauth/google'" },
      {
        filename: source("app/_/modules/oauth/google/index.ts"),
        code: "export { login } from './lib/login'",
      },
      {
        filename: source("app/_/modules/oauth/google/lib/login.ts"),
        code: "import '../../_/lib/token'",
      },
      {
        filename: source("app/_/modules/oauth/_/lib/token.ts"),
        code: "export const getToken = () => ''",
      },
      {
        filename: source("app/_/modules/cart/modules/receipt/index.ts"),
        code: "export { Form } from './components/form'",
      },
      {
        filename: source("app/_/modules/cart/modules/receipt/components/form/form.tsx"),
        code: "import './components/select'",
      },
    ],
    invalid: [],
  })
}
