import { expect, it } from "vite-plus/test"

import {
  countParentHops,
  findDeepSliceEntityTarget,
  getAppRouteOwner,
  getInternalOwners,
  getNearestSliceContainer,
  isAppRouteFile,
  isPathInsidePrefix,
  normalizePath,
  parseModuleReference,
  parseRofdPath,
  resolveImportPath,
  stripFileExtensions,
} from "./paths"

it("normalizePath converts Windows backslashes and collapses dots", () => {
  expect(normalizePath("C:\\repo\\src\\app\\_\\lib\\..\\query.ts")).toBe(
    "C:/repo/src/app/_/query.ts",
  )
})

it("parseRofdPath identifies layers, gen, test, and files directly under src", () => {
  const appFile = parseRofdPath("/repo/examples/react/src/app/(catalog)/index.tsx")
  expect(appFile).toEqual({
    projectRoot: "/repo/examples/react",
    relativePath: "src/app/(catalog)/index.tsx",
    layer: "app",
    layerSubpath: "(catalog)/index.tsx",
    segments: ["(catalog)", "index.tsx"],
    isSrcRootFile: false,
  })

  const apiFile = parseRofdPath("/repo/src/api/products/$id.ts")
  expect(apiFile?.layer).toBe("api")
  expect(apiFile?.segments).toEqual(["products", "$id.ts"])

  const genFile = parseRofdPath("/repo/gen/route-tree.gen.ts")
  expect(genFile?.layer).toBe("gen")

  const testFile = parseRofdPath("/repo/test/browser/login.browser.ts")
  expect(testFile?.layer).toBe("test")

  expect(parseRofdPath("/repo/src/bootstrap.ts")?.isSrcRootFile).toBe(true)
  expect(parseRofdPath("/repo/src/runtime/router.tsx")?.isSrcRootFile).toBe(false)
  expect(parseRofdPath("/repo/src/common/main.ts")?.isSrcRootFile).toBe(false)

  const mainFile = parseRofdPath("/repo/src/main.tsx")
  expect(mainFile?.layer).toBeNull()
  expect(mainFile?.isSrcRootFile).toBe(true)
})

it.each(["C:/repo/src/server.ts", "src/server.ts"])(
  "preserves the project root of %s for relative app imports",
  (filename) => {
    const target = resolveImportPath(filename, "./app/_/lib/query")
    expect(target.parsed?.projectRoot).toBe(parseRofdPath(filename)?.projectRoot)
    expect(target.parsed?.relativePath).toBe("src/app/_/lib/query")
  },
)

it("resolveImportPath resolves # aliases, relative paths, and external packages", () => {
  const importer = "/repo/src/app/(catalog)/_/components/catalog-grid/catalog-grid.tsx"

  const aliasImport = resolveImportPath(importer, "#common/components/button")
  expect(aliasImport.kind).toBe("alias")
  expect(aliasImport.aliasRoot).toBe("common")
  expect(aliasImport.parsed?.relativePath).toBe("src/common/components/button")

  const relativeImport = resolveImportPath(importer, "../../constants/product-sort")
  expect(relativeImport.kind).toBe("relative")
  expect(relativeImport.parentHops).toBe(2)
  expect(relativeImport.parsed?.relativePath).toBe("src/app/(catalog)/_/constants/product-sort")

  const externalImport = resolveImportPath(importer, "@tanstack/react-router")
  expect(externalImport.kind).toBe("external")
  expect(externalImport.parsed).toBeNull()
})

it("getInternalOwners extracts every _ owner prefix along a path", () => {
  const single = parseRofdPath("/repo/src/app/_authorized/profile/_/hooks/use-profile.ts")!
  expect(getInternalOwners(single)).toEqual(["src/app/_authorized/profile"])

  const nested = parseRofdPath("/repo/src/app/_/components/_/floating.ts")!
  expect(getInternalOwners(nested)).toEqual(["src/app", "src/app/_/components"])

  expect(
    isPathInsidePrefix("src/app/_authorized/profile/index.tsx", "src/app/_authorized/profile"),
  ).toBe(true)
  expect(isPathInsidePrefix("src/app/_auth/login/index.tsx", "src/app/_authorized/profile")).toBe(
    false,
  )
})

it("parseModuleReference handles root modules, nested submodules, and deep imports", () => {
  const rootEntry = parseModuleReference(parseRofdPath("/repo/src/app/_/modules/products")!)
  expect(rootEntry).toEqual({
    modulePath: "_/modules/products",
    submodulePath: [],
    innerSegments: [],
    isIndexEntry: true,
  })

  const deepImport = parseModuleReference(
    parseRofdPath("/repo/src/app/_/modules/products/components/product-card")!,
  )
  expect(deepImport).toEqual({
    modulePath: "_/modules/products",
    submodulePath: [],
    innerSegments: ["components", "product-card"],
    isIndexEntry: false,
  })

  const submodule = parseModuleReference(
    parseRofdPath("/repo/src/app/_/modules/cart/modules/receipt/index.ts")!,
  )
  expect(submodule).toEqual({
    modulePath: "_/modules/cart",
    submodulePath: ["receipt"],
    innerSegments: ["index.ts"],
    isIndexEntry: true,
  })
})

it("stripFileExtensions removes compound and simple extensions cleanly", () => {
  expect(stripFileExtensions("button.module.css")).toBe("button")
  expect(stripFileExtensions("use-auth.test.ts")).toBe("use-auth")
  expect(stripFileExtensions("route-tree.gen.ts")).toBe("route-tree")
  expect(stripFileExtensions("vite-env.d.ts")).toBe("vite-env")
  expect(stripFileExtensions("index.tsx")).toBe("index")
  expect(stripFileExtensions("$productId")).toBe("$productId")
})

it("app route helpers distinguish route files from internal files and find slice containers", () => {
  const routeFile = parseRofdPath("/repo/src/app/_authorized/profile/index.tsx")!
  const internalFile = parseRofdPath("/repo/src/app/_authorized/profile/_/hooks/use-profile.ts")!

  expect(isAppRouteFile(routeFile)).toBe(true)
  expect(isAppRouteFile(internalFile)).toBe(false)
  expect(getAppRouteOwner(routeFile)).toBe("_authorized/profile")
  expect(getAppRouteOwner(internalFile)).toBe("_authorized/profile")
  expect(countParentHops("../../_/client")).toBe(2)

  expect(getNearestSliceContainer(internalFile)).toEqual({
    containerPath: "src/app/_authorized/profile/_",
    containerKind: "internal",
    sliceSegment: "hooks",
    restSegments: ["use-profile.ts"],
  })
})

it("findDeepSliceEntityTarget detects deep imports into multi-file slice entities including nested ones", () => {
  const page = parseRofdPath("/repo/src/app/(catalog)/index.tsx")!
  const deepButton = parseRofdPath("/repo/src/common/components/button/button")!
  const publicButton = parseRofdPath("/repo/src/common/components/button")!
  const insideButton = parseRofdPath("/repo/src/common/components/button/button.tsx")!
  const buttonStyle = parseRofdPath("/repo/src/common/components/button/button.module.css")!

  expect(findDeepSliceEntityTarget(deepButton, page)).toEqual({
    entityPrefix: "src/common/components/button",
    entityName: "button",
    slice: "components",
  })
  expect(findDeepSliceEntityTarget(publicButton, page)).toBeNull()
  expect(findDeepSliceEntityTarget(buttonStyle, insideButton)).toBeNull()

  const overlays = parseRofdPath("/repo/src/app/_/components/overlays/overlays.tsx")!
  const nestedModalPublic = parseRofdPath(
    "/repo/src/app/_/components/overlays/components/product-form-modal",
  )!
  const nestedModalDeep = parseRofdPath(
    "/repo/src/app/_/components/overlays/components/product-form-modal/product-form-modal",
  )!

  expect(findDeepSliceEntityTarget(nestedModalPublic, overlays)).toBeNull()
  expect(findDeepSliceEntityTarget(nestedModalDeep, overlays)).toEqual({
    entityPrefix: "src/app/_/components/overlays/components/product-form-modal",
    entityName: "product-form-modal",
    slice: "components",
  })
})

it.each(["test", "gen", "src", "src/app"])("keeps the route %s inside the app layer", (route) => {
  const importer = `/work/test/site/src/app/${route}/index.tsx`
  expect(parseRofdPath(importer)).toMatchObject({
    layer: "app",
    projectRoot: "/work/test/site",
    layerSubpath: `${route}/index.tsx`,
  })
  expect(resolveImportPath(importer, "#app/test/_/lib/query").parsed?.layer).toBe("app")
})

it("locates the innermost slice in a nested component", () => {
  const parsed = parseRofdPath(
    "/repo/src/app/_/modules/cart/components/form/components/select/hooks/use-select.ts",
  )!
  expect(getNearestSliceContainer(parsed)).toMatchObject({
    containerPath: "src/app/_/modules/cart/components/form/components/select",
    sliceSegment: "hooks",
    restSegments: ["use-select.ts"],
  })
})

it("keeps modules routes distinct from the modules slice", () => {
  expect(parseRofdPath("/repo/src/app/modules/index.tsx")?.layer).toBe("app")
  const local = parseRofdPath("/repo/src/app/(shop)/checkout/_/modules/cart/lib/items.ts")!
  expect(parseModuleReference(local)?.modulePath).toBe("(shop)/checkout/_/modules/cart")
  expect(getInternalOwners(local)).toEqual(["src/app/(shop)/checkout"])
  expect(getNearestSliceContainer(local)?.containerPath).toBe(
    "src/app/(shop)/checkout/_/modules/cart",
  )
})
