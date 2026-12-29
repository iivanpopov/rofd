import fs from "node:fs"
import path from "node:path"

export type RofdLayer = "common" | "api" | "routes" | "assets" | "gen" | "test"

export interface ParsedRofdPath {
  projectRoot: string
  relativePath: string
  layer: RofdLayer | null
  layerSubpath: string
  segments: string[]
  isSrcRootFile: boolean
}

export interface ResolvedImportPath {
  kind: "alias" | "relative" | "external"
  resolvedPath: string | null
  parsed: ParsedRofdPath | null
  aliasRoot: RofdLayer | null
  parentHops: number
}

export interface ModuleRootInfo {
  moduleDir: string
  modulePath: string
  moduleName: string
  moduleSegments: string[]
}

export interface ModuleReferenceInfo {
  modulePath: string
  submodulePath: string[]
  innerSegments: string[]
  isIndexEntry: boolean
}

const SRC_LAYERS = new Set(["routes", "common", "api", "assets"])

const ALIAS_LAYER_MAP: Record<string, { layer: RofdLayer; basePrefix: string }> = {
  "#routes/": { layer: "routes", basePrefix: "src/routes/" },
  "#common/": { layer: "common", basePrefix: "src/common/" },
  "#api/": { layer: "api", basePrefix: "src/api/" },
  "#assets/": { layer: "assets", basePrefix: "src/assets/" },
  "#gen/": { layer: "gen", basePrefix: "gen/" },
}

export const normalizePath = (filePath: string): string => {
  const posix = filePath.replaceAll("\\", "/")
  return path.posix.normalize(posix)
}

export const parseRofdPath = (filePath: string): ParsedRofdPath | null => {
  const normalized = normalizePath(filePath)
  const parts = normalized.split("/")

  // WHY: route names and resource paths may themselves contain src, gen or test.
  const layerRoot = parts.findIndex(
    (part, index) => part === "src" && SRC_LAYERS.has(parts[index + 1]),
  )
  const rootIndex =
    layerRoot === -1
      ? parts.findLastIndex((part) => part === "src" || part === "gen" || part === "test")
      : layerRoot
  if (rootIndex < 0) return null
  const rootKind = parts[rootIndex]

  const projectRoot = parts.slice(0, rootIndex).join("/") || "/"
  const relativeParts = parts.slice(rootIndex)
  const relativePath = relativeParts.join("/")

  if (rootKind === "gen" || rootKind === "test") {
    const segments = relativeParts.slice(1).filter((segment) => segment.length > 0)
    return {
      projectRoot,
      relativePath,
      layer: rootKind,
      layerSubpath: segments.join("/"),
      segments,
      isSrcRootFile: false,
    }
  }

  const firstInsideSrc = relativeParts[1]
  if (!firstInsideSrc) return null

  if (SRC_LAYERS.has(firstInsideSrc)) {
    const segments = relativeParts.slice(2).filter(Boolean)
    return {
      projectRoot,
      relativePath,
      layer: firstInsideSrc as RofdLayer,
      layerSubpath: segments.join("/"),
      segments,
      isSrcRootFile: false,
    }
  }

  return {
    projectRoot,
    relativePath,
    layer: null,
    layerSubpath: relativeParts.slice(1).join("/"),
    segments: relativeParts.slice(1),
    isSrcRootFile: relativeParts.length === 2,
  }
}

export const countParentHops = (source: string): number => {
  const segments = source.split("/")
  let hops = 0
  for (const segment of segments) {
    if (segment === "..") {
      hops += 1
    } else if (segment === ".") {
      continue
    } else {
      break
    }
  }
  return hops
}

export const resolveImportPath = (importerFilePath: string, source: string): ResolvedImportPath => {
  const importer = parseRofdPath(importerFilePath)

  for (const [prefix, mapping] of Object.entries(ALIAS_LAYER_MAP)) {
    if (source.startsWith(prefix)) {
      const rest = source.slice(prefix.length)
      const projectRoot = importer?.projectRoot ?? ""
      const resolvedPath = projectRoot
        ? path.posix.join(projectRoot, mapping.basePrefix, rest)
        : path.posix.join(mapping.basePrefix, rest)
      return {
        kind: "alias",
        resolvedPath,
        parsed: parseRofdPath(resolvedPath),
        aliasRoot: mapping.layer,
        parentHops: 0,
      }
    }
  }

  if (source.startsWith("./") || source.startsWith("../") || source === "." || source === "..") {
    const normalizedImporter = normalizePath(importerFilePath)
    const importerDir = path.posix.dirname(normalizedImporter)
    const resolvedPath = path.posix.join(importerDir, source)
    return {
      kind: "relative",
      resolvedPath,
      parsed: parseRofdPath(resolvedPath),
      aliasRoot: null,
      parentHops: countParentHops(source),
    }
  }

  return {
    kind: "external",
    resolvedPath: null,
    parsed: null,
    aliasRoot: null,
    parentHops: 0,
  }
}

export const getInternalOwners = (parsed: ParsedRofdPath): string[] => {
  const relativeParts = parsed.relativePath.split("/")
  const owners: string[] = []

  for (let i = 0; i < relativeParts.length; i += 1) {
    if (relativeParts[i] === "_") {
      owners.push(relativeParts.slice(0, i).join("/"))
    }
  }

  return owners
}

export const isPathInsidePrefix = (relativePath: string, ownerPrefix: string): boolean =>
  relativePath === ownerPrefix || relativePath.startsWith(`${ownerPrefix}/`)

export const stripFileExtensions = (fileName: string): string => {
  const compoundSuffixes = [
    ".module.css",
    ".module.scss",
    ".module.sass",
    ".module.less",
    ".test.tsx",
    ".test.ts",
    ".test.jsx",
    ".test.js",
    ".spec.tsx",
    ".spec.ts",
    ".spec.jsx",
    ".spec.js",
    ".browser.ts",
    ".browser.tsx",
    ".gen.ts",
    ".gen.tsx",
    ".d.ts",
    ".d.mts",
    ".d.cts",
  ]

  for (const suffix of compoundSuffixes) {
    if (fileName.endsWith(suffix)) {
      return fileName.slice(0, -suffix.length)
    }
  }

  const lastDot = fileName.lastIndexOf(".")
  if (lastDot <= 0) return fileName
  return fileName.slice(0, lastDot)
}

export const isIndexFileName = (segment: string): boolean =>
  segment === "index" || /^index\.[cm]?[jt]sx?$/.test(segment)

export const STANDARD_SLICES = new Set(["components", "hooks", "lib", "constants"])

const RESERVED_MODULE_DIRS = new Set([...STANDARD_SLICES, "types", "modules", "_"])

const readDirectory = (directory: string) => {
  try {
    return fs.readdirSync(directory, { withFileTypes: true })
  } catch {
    return null
  }
}

const hasIndex = (entries: fs.Dirent[]) =>
  entries.some((entry) => entry.isFile() && isIndexFileName(entry.name))

// WHY: Include the owning route so same-named modules have distinct public boundaries.
export const getModuleRoot = (parsed: ParsedRofdPath): ModuleRootInfo | null => {
  if (parsed.layer !== "routes") return null
  const internalIndex = parsed.segments.indexOf("_")
  if (internalIndex === -1 || parsed.segments[internalIndex + 1] !== "modules") return null
  const moduleName = parsed.segments[internalIndex + 2]
  if (!moduleName) return null
  const ownerSegments = parsed.segments.slice(0, internalIndex)
  const modulePath = [...ownerSegments, "_", "modules", moduleName].join("/")
  return {
    moduleDir: `src/routes/${modulePath}`,
    modulePath,
    moduleName,
    moduleSegments: parsed.segments.slice(internalIndex + 3),
  }
}

export const inspectModule = (parsed: ParsedRofdPath) => {
  const root = getModuleRoot(parsed)
  if (!root) return null
  const directory = path.join(parsed.projectRoot, root.moduleDir)
  const files = readDirectory(directory)
  if (!files) return null
  if (hasIndex(files)) return { kind: "module" } as const

  const entries = new Set<string>()
  for (const child of files) {
    if (
      !child.isDirectory() ||
      child.name.startsWith(".") ||
      RESERVED_MODULE_DIRS.has(child.name)
    ) {
      continue
    }
    const children = readDirectory(path.join(directory, child.name))
    if (children && hasIndex(children)) entries.add(child.name)
  }
  if (entries.size === 0) return { kind: "missing" } as const
  return { kind: "family", entries } as const
}

export const parseModuleReference = (
  parsed: ParsedRofdPath,
  transit = false,
): ModuleReferenceInfo | null => {
  const root = getModuleRoot(parsed)
  if (!root) return null

  const rest = root.moduleSegments.slice(transit ? 1 : 0)

  const submodulePath: string[] = []
  let cursor = 0

  while (
    cursor + 1 < rest.length &&
    rest[cursor] === "modules" &&
    !isIndexFileName(rest[cursor + 1])
  ) {
    submodulePath.push(rest[cursor + 1])
    cursor += 2
  }

  const innerSegments = rest.slice(cursor)
  const isIndexEntry =
    innerSegments.length === 0 || (innerSegments.length === 1 && isIndexFileName(innerSegments[0]))

  return {
    modulePath: root.modulePath,
    submodulePath,
    innerSegments,
    isIndexEntry,
  }
}

export const isRouteFile = (parsed: ParsedRofdPath): boolean => {
  if (parsed.layer !== "routes") return false
  return !parsed.segments.includes("_")
}

export const getRouteOwner = (parsed: ParsedRofdPath): string | null => {
  if (parsed.layer !== "routes") return null
  const internalIndex = parsed.segments.indexOf("_")
  if (internalIndex === -1) {
    return parsed.segments.slice(0, -1).join("/")
  }
  return parsed.segments.slice(0, internalIndex).join("/")
}

interface SliceContainer {
  containerPath: string
  containerKind: "common" | "module" | "internal" | "entity"
  sliceSegment: string
  restSegments: string[]
}

export const getSliceContainers = (parsed: ParsedRofdPath, transit = false): SliceContainer[] => {
  const parts = parsed.relativePath.split("/")
  const internalIndex = parts.lastIndexOf("_")
  let cursor: number
  let kind: SliceContainer["containerKind"]

  const moduleRoot = getModuleRoot(parsed)
  const ref = moduleRoot ? parseModuleReference(parsed, transit) : null

  if (
    ref &&
    !ref.innerSegments.includes("_") &&
    !(transit && moduleRoot?.moduleSegments[0] === "_")
  ) {
    cursor = parts.length - ref.innerSegments.length
    kind = "module"
  } else if (internalIndex !== -1) {
    cursor = internalIndex + 1
    kind = "internal"
  } else if (parsed.layer === "common") {
    cursor = 2
    kind = "common"
  } else {
    return []
  }

  const containers: SliceContainer[] = []
  while (cursor + 1 < parts.length) {
    const slice = parts[cursor]
    containers.push({
      containerPath: parts.slice(0, cursor).join("/"),
      containerKind: kind,
      sliceSegment: slice,
      restSegments: parts.slice(cursor + 1),
    })
    if (!STANDARD_SLICES.has(slice)) break
    cursor += 2
    kind = "entity"
  }
  return containers
}

export const getNearestSliceContainer = (parsed: ParsedRofdPath, transit = false) =>
  getSliceContainers(parsed, transit).at(-1) ?? null

export interface DeepSliceEntityTarget {
  entityPrefix: string
  entityName: string
  slice: string
}

export const findDeepSliceEntityTarget = (
  target: ParsedRofdPath,
  importer: ParsedRofdPath,
  transit = false,
): DeepSliceEntityTarget | null => {
  if (target.layer !== "common" && target.layer !== "routes") {
    return null
  }

  for (const container of getSliceContainers(target, transit)) {
    const { containerPath, sliceSegment: slice, restSegments: rest } = container
    if (!STANDARD_SLICES.has(slice) || rest.length < 2) break
    const entityName = rest[0]
    const entityPrefix = `${containerPath}/${slice}/${entityName}`
    if (isPathInsidePrefix(importer.relativePath, entityPrefix)) continue
    if (rest.length === 2 && isIndexFileName(rest[1])) return null
    return { entityPrefix, entityName, slice }
  }
  return null
}
