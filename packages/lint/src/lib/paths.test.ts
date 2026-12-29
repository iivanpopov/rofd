import { expect, it } from "vite-plus/test"

import {
  countParentHops,
  findDeepSliceEntityTarget,
  getInternalOwners,
  getModuleRoot,
  getNearestSliceContainer,
  getRouteOwner,
  isPathInsidePrefix,
  isRouteFile,
  normalizePath,
  parseModuleReference,
  parseRofdPath,
  resolveImportPath,
  stripFileExtensions,
} from "./paths"

it("Should convert Windows backslashes and collapse relative dot segments", () => {
  expect(normalizePath("C:\\repo\\src\\routes\\_\\lib\\..\\query.ts")).toBe(
    "C:/repo/src/routes/_/query.ts",
  )
})

it("Should identify layers, gen, test, and files directly under src", () => {
  const routeFile = parseRofdPath("/repo/examples/react/src/routes/(catalog)/index.tsx")
  expect(routeFile).toStrictEqual({
    projectRoot: "/repo/examples/react",
    relativePath: "src/routes/(catalog)/index.tsx",
    layer: "routes",
    layerSubpath: "(catalog)/index.tsx",
    segments: ["(catalog)", "index.tsx"],
    isSrcRootFile: false,
  })

  const apiFile = parseRofdPath("/repo/src/api/products/$id.ts")
  expect(apiFile?.layer).toBe("api")
  expect(apiFile?.segments).toStrictEqual(["products", "$id.ts"])

  expect(parseRofdPath("/repo/gen/route-tree.gen.ts")?.layer).toBe("gen")
  expect(parseRofdPath("/repo/test/browser/login.browser.ts")?.layer).toBe("test")

  expect(parseRofdPath("/repo/src/bootstrap.ts")?.isSrcRootFile).toBe(true)
  expect(parseRofdPath("/repo/src/runtime/router.tsx")?.isSrcRootFile).toBe(false)
  expect(parseRofdPath("/repo/src/common/main.ts")?.isSrcRootFile).toBe(false)

  const mainFile = parseRofdPath("/repo/src/main.tsx")
  expect(mainFile?.layer).toBeNull()
  expect(mainFile?.isSrcRootFile).toBe(true)
})

it("Should keep routes named after reserved directories inside the routes layer", () => {
  ;["test", "gen", "src", "src/routes", "modules"].forEach((route) => {
    const importer = `/work/test/site/src/routes/${route}/index.tsx`
    const parsed = parseRofdPath(importer)
    expect(parsed).toStrictEqual({
      projectRoot: "/work/test/site",
      relativePath: `src/routes/${route}/index.tsx`,
      layer: "routes",
      layerSubpath: `${route}/index.tsx`,
      segments: [...route.split("/"), "index.tsx"],
      isSrcRootFile: false,
    })
    expect(getModuleRoot(parsed!)).toBeNull()
    expect(resolveImportPath(importer, "#routes/test/_/lib/query").parsed?.layer).toBe("routes")
  })
})

it("Should preserve the project root for relative app imports from src root files", () => {
  ;["C:/repo/src/server.ts", "src/server.ts"].forEach((filename) => {
    const target = resolveImportPath(filename, "./routes/_/lib/query")
    expect(target.parsed?.projectRoot).toBe(parseRofdPath(filename)?.projectRoot)
    expect(target.parsed?.relativePath).toBe("src/routes/_/lib/query")
  })
})

it("Should resolve # aliases, relative paths, and external packages", () => {
  const importer = "/repo/src/routes/(catalog)/_/components/catalog-grid/catalog-grid.tsx"

  const aliasImport = resolveImportPath(importer, "#common/components/button")
  expect(aliasImport.kind).toBe("alias")
  expect(aliasImport.aliasRoot).toBe("common")
  expect(aliasImport.parsed?.relativePath).toBe("src/common/components/button")

  const relativeImport = resolveImportPath(importer, "../../constants/product-sort")
  expect(relativeImport.kind).toBe("relative")
  expect(relativeImport.parentHops).toBe(2)
  expect(relativeImport.parsed?.relativePath).toBe("src/routes/(catalog)/_/constants/product-sort")

  const externalImport = resolveImportPath(importer, "@tanstack/react-router")
  expect(externalImport.kind).toBe("external")
  expect(externalImport.parsed).toBeNull()
})

it("Should extract every _ owner prefix and check owner prefix membership", () => {
  const single = parseRofdPath("/repo/src/routes/_authorized/profile/_/hooks/use-profile.ts")!
  expect(getInternalOwners(single)).toStrictEqual(["src/routes/_authorized/profile"])

  const nested = parseRofdPath("/repo/src/routes/_/components/_/floating.ts")!
  expect(getInternalOwners(nested)).toStrictEqual(["src/routes", "src/routes/_/components"])

  expect(
    isPathInsidePrefix(
      "src/routes/_authorized/profile/index.tsx",
      "src/routes/_authorized/profile",
    ),
  ).toBe(true)
  expect(
    isPathInsidePrefix("src/routes/_auth/login/index.tsx", "src/routes/_authorized/profile"),
  ).toBe(false)
})

it("Should parse root modules, nested submodules, and deep module imports", () => {
  const rootEntry = parseModuleReference(parseRofdPath("/repo/src/routes/_/modules/products")!)
  expect(rootEntry).toStrictEqual({
    modulePath: "_/modules/products",
    submodulePath: [],
    innerSegments: [],
    isIndexEntry: true,
  })

  const deepImport = parseModuleReference(
    parseRofdPath("/repo/src/routes/_/modules/products/components/product-card")!,
  )
  expect(deepImport).toStrictEqual({
    modulePath: "_/modules/products",
    submodulePath: [],
    innerSegments: ["components", "product-card"],
    isIndexEntry: false,
  })

  const submodule = parseModuleReference(
    parseRofdPath("/repo/src/routes/_/modules/cart/modules/receipt/index.ts")!,
  )
  expect(submodule).toStrictEqual({
    modulePath: "_/modules/cart",
    submodulePath: ["receipt"],
    innerSegments: ["index.ts"],
    isIndexEntry: true,
  })
})

it("Should keep modules routes distinct from route-owned modules", () => {
  const route = parseRofdPath("/repo/src/routes/modules/index.tsx")!
  expect(route.layer).toBe("routes")
  expect(getModuleRoot(route)).toBeNull()

  const local = parseRofdPath("/repo/src/routes/(shop)/checkout/_/modules/cart/lib/items.ts")!
  expect(local.layer).toBe("routes")
  expect(parseModuleReference(local)?.modulePath).toBe("(shop)/checkout/_/modules/cart")
  expect(getInternalOwners(local)).toStrictEqual(["src/routes/(shop)/checkout"])
  expect(getNearestSliceContainer(local)?.containerPath).toBe(
    "src/routes/(shop)/checkout/_/modules/cart",
  )

  const winPath = parseRofdPath("C:\\repo\\src\\routes\\modules\\_\\modules\\cart\\index.ts")!
  expect(winPath.layer).toBe("routes")
  expect(getModuleRoot(winPath)).toStrictEqual({
    moduleDir: "src/routes/modules/_/modules/cart",
    modulePath: "modules/_/modules/cart",
    moduleName: "cart",
    moduleSegments: ["index.ts"],
  })
})

it("Should not treat modules/index.ts as a submodule name", () => {
  const catalogIndex = parseRofdPath("/repo/src/routes/_/modules/cart/modules/index.ts")!
  expect(parseModuleReference(catalogIndex)).toStrictEqual({
    modulePath: "_/modules/cart",
    submodulePath: [],
    innerSegments: ["modules", "index.ts"],
    isIndexEntry: false,
  })
})

it("Should remove compound and simple file extensions", () => {
  const cases: Array<[string, string]> = [
    ["button.module.css", "button"],
    ["use-auth.test.ts", "use-auth"],
    ["route-tree.gen.ts", "route-tree"],
    ["vite-env.d.ts", "vite-env"],
    ["index.tsx", "index"],
    ["$productId", "$productId"],
  ]

  cases.forEach(([input, expected]) => {
    expect(stripFileExtensions(input)).toBe(expected)
  })
})

it("Should distinguish route files from internal files and locate slice containers", () => {
  const routeFile = parseRofdPath("/repo/src/routes/_authorized/profile/index.tsx")!
  const internalFile = parseRofdPath("/repo/src/routes/_authorized/profile/_/hooks/use-profile.ts")!

  expect(isRouteFile(routeFile)).toBe(true)
  expect(isRouteFile(internalFile)).toBe(false)
  expect(getRouteOwner(routeFile)).toBe("_authorized/profile")
  expect(getRouteOwner(internalFile)).toBe("_authorized/profile")
  expect(countParentHops("../../_/client")).toBe(2)

  expect(getNearestSliceContainer(internalFile)).toStrictEqual({
    containerPath: "src/routes/_authorized/profile/_",
    containerKind: "internal",
    sliceSegment: "hooks",
    restSegments: ["use-profile.ts"],
  })
})

it("Should locate the innermost slice in a nested component", () => {
  const parsed = parseRofdPath(
    "/repo/src/routes/_/modules/cart/components/form/components/select/hooks/use-select.ts",
  )!
  expect(getNearestSliceContainer(parsed)).toStrictEqual({
    containerPath: "src/routes/_/modules/cart/components/form/components/select",
    containerKind: "entity",
    sliceSegment: "hooks",
    restSegments: ["use-select.ts"],
  })
})

it("Should detect deep imports into multi-file slice entities including nested ones", () => {
  const page = parseRofdPath("/repo/src/routes/(catalog)/index.tsx")!
  const deepButton = parseRofdPath("/repo/src/common/components/button/button")!
  const publicButton = parseRofdPath("/repo/src/common/components/button")!
  const insideButton = parseRofdPath("/repo/src/common/components/button/button.tsx")!
  const buttonStyle = parseRofdPath("/repo/src/common/components/button/button.module.css")!

  expect(findDeepSliceEntityTarget(deepButton, page)).toStrictEqual({
    entityPrefix: "src/common/components/button",
    entityName: "button",
    slice: "components",
  })
  expect(findDeepSliceEntityTarget(publicButton, page)).toBeNull()
  expect(findDeepSliceEntityTarget(buttonStyle, insideButton)).toBeNull()

  const overlays = parseRofdPath("/repo/src/routes/_/components/overlays/overlays.tsx")!
  const nestedModalPublic = parseRofdPath(
    "/repo/src/routes/_/components/overlays/components/product-form-modal",
  )!
  const nestedModalDeep = parseRofdPath(
    "/repo/src/routes/_/components/overlays/components/product-form-modal/product-form-modal",
  )!

  expect(findDeepSliceEntityTarget(nestedModalPublic, overlays)).toBeNull()
  expect(findDeepSliceEntityTarget(nestedModalDeep, overlays)).toStrictEqual({
    entityPrefix: "src/routes/_/components/overlays/components/product-form-modal",
    entityName: "product-form-modal",
    slice: "components",
  })
})
