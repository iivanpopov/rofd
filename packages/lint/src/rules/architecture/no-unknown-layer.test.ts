import { createRuleTester } from "../../lib/rule-tester"
import { noUnknownLayerRule } from "./no-unknown-layer"

createRuleTester().run("no-unknown-layer", noUnknownLayerRule, {
  valid: [
    {
      name: "Should allow root entry files directly under src/",
      filename: "/repo/src/main.tsx",
      code: "export const x = 1",
    },
    {
      name: "Should allow files inside standard ROFD layers",
      filename: "/repo/src/routes/index.tsx",
      code: "export const x = 1",
    },
    {
      name: "Should allow SvelteKit src/params/index.ts",
      filename: "/repo/src/params/index.ts",
      options: ["sveltekit"],
      code: "export {}",
    },
  ],
  invalid: [
    {
      name: "Should reject unknown top-level directory under src/",
      filename: "/repo/src/app/index.tsx",
      code: "export const x = 1",
      errors: [{ messageId: "unknownLayer", data: { dir: "app" } }],
    },
    {
      name: "Should reject legacy SvelteKit src/params/<matcher>.ts directory",
      filename: "/repo/src/params/integer.ts",
      options: ["sveltekit"],
      code: "export {}",
      errors: [{ messageId: "unknownLayer" }],
    },
  ],
})
