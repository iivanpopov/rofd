import { createRuleTester } from "../../lib/rule-tester"
import { routeIsolationRule } from "./route-isolation"

const ruleTester = createRuleTester()

ruleTester.run("route-isolation", routeIsolationRule, {
  valid: [
    {
      name: "route imports its own CSS module and own _/ slice",
      filename: "/repo/src/app/(catalog)/index.tsx",
      code: `
        import { CatalogGrid } from './_/components/catalog-grid'
        import styles from './index.module.css'
      `,
    },
    {
      name: "route imports ancestor _/ and root #app/_/",
      filename: "/repo/src/app/_authorized/profile/index.tsx",
      code: `
        import { overlays } from '#app/_/lib/overlays'
        import { guard } from '../_/lib/guard'
      `,
    },
    {
      name: "main.tsx outside src/app/ is not restricted by route-isolation",
      filename: "/repo/src/main.tsx",
      code: "import { routeTree } from '#gen/route-tree.gen'",
    },
  ],
  invalid: [
    {
      name: "test and gen route names do not bypass isolation",
      filename: "/repo/src/app/test/index.tsx",
      code: "import '#app/gen/route'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "route cannot import sibling route file",
      filename: "/repo/src/app/_authorized/profile/index.tsx",
      code: "import { Route } from '#app/_auth/route'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "internal component cannot import its own route index.tsx (use getRouteApi instead)",
      filename: "/repo/src/app/(catalog)/_/components/catalog-grid/catalog-grid.tsx",
      code: "import { Route } from '../../../index'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
    {
      name: "route cannot import __root.tsx",
      filename: "/repo/src/app/_authorized/profile/index.tsx",
      code: "import { Route } from '#app/__root'",
      errors: [{ messageId: "forbiddenRouteImport" }],
    },
  ],
})
