import { createRuleTester } from "../../lib/rule-tester"
import { noUnknownLayerRule } from "./no-unknown-layer"

const ruleTester = createRuleTester()

ruleTester.run("no-unknown-layer", noUnknownLayerRule, {
  valid: [
    {
      name: "root entry files directly under src/ are allowed without whitelist",
      filename: "/repo/src/main.tsx",
      code: "export const x = 1",
    },
    {
      name: "router.tsx directly under src/ is allowed",
      filename: "/repo/src/router.tsx",
      code: "export const getRouter = () => null",
    },
    {
      name: "files inside standard ROFD layers are allowed",
      filename: "/repo/src/app/index.tsx",
      code: "export const x = 1",
    },
    {
      name: "files inside src/common/ are allowed",
      filename: "/repo/src/common/lib/date.ts",
      code: "export const x = 1",
    },
    {
      name: "files inside src/api/ are allowed",
      filename: "/repo/src/api/users.ts",
      code: "export const x = 1",
    },
    {
      name: "files inside src/assets/styles/ are allowed",
      filename: "/repo/src/assets/styles/app.css.ts",
      code: "export const x = 1",
    },
  ],
  invalid: [
    {
      name: "src/routes/ is rejected in favor of src/app/",
      filename: "/repo/src/routes/index.tsx",
      code: "export const x = 1",
      errors: [{ messageId: "unknownLayer", data: { dir: "routes" } }],
    },
    {
      name: "src/utils/ is rejected",
      filename: "/repo/src/utils/format.ts",
      code: "export const x = 1",
      errors: [{ messageId: "unknownLayer", data: { dir: "utils" } }],
    },
    {
      name: "src/components/ is rejected",
      filename: "/repo/src/components/button.tsx",
      code: "export const x = 1",
      errors: [{ messageId: "unknownLayer", data: { dir: "components" } }],
    },
    {
      name: "src/styles/ is rejected in favor of src/assets/styles/",
      filename: "/repo/src/styles/theme.ts",
      code: "export const x = 1",
      errors: [{ messageId: "unknownLayer", data: { dir: "styles" } }],
    },
  ],
})
