import { createRuleTester } from "../../lib/rule-tester"
import { noDefaultExportRule } from "./no-default-export"

const ruleTester = createRuleTester()

ruleTester.run("no-default-export", noDefaultExportRule, {
  valid: [
    {
      name: "named export in application file",
      filename: "/repo/src/app/_/components/search-dialog.tsx",
      code: "export const SearchDialog = () => null",
    },
    {
      name: "default export allowed in vite.config.ts",
      filename: "/repo/docs/vite.config.ts",
      code: "export default { server: { port: 3000 } }",
    },
    {
      name: "default export allowed in cloudflare.config.ts",
      filename: "/repo/docs/cloudflare.config.ts",
      code: "export default { worker: { name: 'docs' } }",
    },
    {
      name: "default export allowed in stylelint.config.mjs",
      filename: "/repo/stylelint.config.mjs",
      code: "export default {}",
    },
  ],
  invalid: [
    {
      name: "default export declaration in component file",
      filename: "/repo/src/app/_/components/search-dialog.tsx",
      code: "export default () => null",
      errors: [{ messageId: "noDefaultExport" }],
    },
    {
      name: "re-export as default in regular module",
      filename: "/repo/src/common/lib/format.ts",
      code: "const format = () => ''; export { format as default }",
      errors: [{ messageId: "noDefaultExport" }],
    },
  ],
})
