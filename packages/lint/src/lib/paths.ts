import path from "node:path"

export type RofdLayer = "common" | "api" | "modules" | "app" | "assets" | "gen" | "test"

export interface ParsedRofdPath {
  projectRoot: string
  relativePath: string
  layer: RofdLayer | null
  layerSubpath: string
  segments: string[]
  isEntryFile: boolean
}

export interface ResolvedImportPath {
  kind: "alias" | "relative" | "external"
  resolvedPath: string | null
  parsed: ParsedRofdPath | null
  aliasRoot: RofdLayer | null
  parentHops: number
}

export interface ModuleReferenceInfo {
  moduleName: string
  submodulePath: string[]
  innerSegments: string[]
  isIndexEntry: boolean
}

const SRC_LAYERS = new Set<RofdLayer>(["common", "api", "modules", "app", "assets"])

const ALIAS_LAYER_MAP: Record<string, { layer: RofdLayer; basePrefix: string }> = {
  "#common/": { layer: "common", basePrefix: "src/common/" },
  "#api/": { layer: "api", basePrefix: "src/api/" },
  "#modules/": { layer: "modules", basePrefix: "src/modules/" },
  "#app/": { layer: "app", basePrefix: "src/app/" },
  "#assets/": { layer: "assets", basePrefix: "src/assets/" },
  "#gen/": { layer: "gen", basePrefix: "gen/" },
}

export const normalizePath = (filePath: string): string => {
  const posix = filePath.replace(/\\/g, "/")
  return path.posix.normalize(posix)
}

export const parseRofdPath = (filePath: string): ParsedRofdPath | null => {
  const normalized = normalizePath(filePath)
  const parts = normalized.split("/")

  let rootIndex = -1
  let rootKind: "src" | "gen" | "test" | null = null

  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const part = parts[i]
    if (part === "src" || part === "gen" || part === "test") {
      rootIndex = i
      rootKind = part
      break
    }
  }

  if (rootIndex === -1 || !rootKind) return null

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
      isEntryFile: false,
    }
  }

  const firstInsideSrc = relativeParts[1]
  if (!firstInsideSrc) return null

  if (SRC_LAYERS.has(firstInsideSrc as RofdLayer)) {
    const layer = firstInsideSrc as RofdLayer
    const segments = relativeParts.slice(2).filter((segment) => segment.length > 0)
    return {
      projectRoot,
      relativePath,
      layer,
      layerSubpath: segments.join("/"),
      segments,
      isEntryFile: false,
    }
  }

  const isEntryFile = relativeParts.length === 2 && /^main\.[cm]?[jt]sx?$/.test(firstInsideSrc)
  return {
    projectRoot,
    relativePath,
    layer: null,
    layerSubpath: relativeParts.slice(1).join("/"),
    segments: relativeParts.slice(1),
    isEntryFile,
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
    const resolvedPath = path.posix.resolve(importerDir, source)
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

export const parseModuleReference = (parsed: ParsedRofdPath): ModuleReferenceInfo | null => {
  if (parsed.layer !== "modules" || parsed.segments.length === 0) return null

  const moduleName = parsed.segments[0]
  const rest = parsed.segments.slice(1)

  const submodulePath: string[] = []
  let cursor = 0

  while (cursor + 1 < rest.length && rest[cursor] === "modules") {
    submodulePath.push(rest[cursor + 1])
    cursor += 2
  }

  const innerSegments = rest.slice(cursor)
  const isIndexEntry =
    innerSegments.length === 0 || (innerSegments.length === 1 && isIndexFileName(innerSegments[0]))

  return {
    moduleName,
    submodulePath,
    innerSegments,
    isIndexEntry,
  }
}

export const isAppRouteFile = (parsed: ParsedRofdPath): boolean => {
  if (parsed.layer !== "app") return false
  return !parsed.segments.includes("_")
}

export const getAppRouteOwner = (parsed: ParsedRofdPath): string | null => {
  if (parsed.layer !== "app") return null
  const internalIndex = parsed.segments.indexOf("_")
  if (internalIndex === -1) {
    return parsed.segments.slice(0, -1).join("/")
  }
  return parsed.segments.slice(0, internalIndex).join("/")
}

export const getNearestSliceContainer = (
  parsed: ParsedRofdPath,
): {
  containerPath: string
  containerKind: "common" | "module" | "internal"
  sliceSegment: string
  restSegments: string[]
} | null => {
  const parts = parsed.relativePath.split("/")

  for (let i = parts.length - 1; i >= 0; i -= 1) {
    if (parts[i] === "_") {
      const sliceSegment = parts[i + 1]
      if (!sliceSegment || i + 2 >= parts.length) return null
      return {
        containerPath: parts.slice(0, i + 1).join("/"),
        containerKind: "internal",
        sliceSegment,
        restSegments: parts.slice(i + 2),
      }
    }
  }

  if (parsed.layer === "common" && parsed.segments.length >= 2) {
    return {
      containerPath: "src/common",
      containerKind: "common",
      sliceSegment: parsed.segments[0],
      restSegments: parsed.segments.slice(1),
    }
  }

  if (parsed.layer === "modules" && parsed.segments.length >= 3) {
    let containerEnd = 1
    while (
      containerEnd + 2 < parsed.segments.length &&
      parsed.segments[containerEnd] === "modules"
    ) {
      containerEnd += 2
    }
    const sliceSegment = parsed.segments[containerEnd]
    const restSegments = parsed.segments.slice(containerEnd + 1)
    if (!sliceSegment || restSegments.length === 0) return null
    return {
      containerPath: `src/modules/${parsed.segments.slice(0, containerEnd).join("/")}`,
      containerKind: "module",
      sliceSegment,
      restSegments,
    }
  }

  return null
}

const STANDARD_SLICES = new Set(["components", "hooks", "lib", "constants"])

export interface DeepSliceEntityTarget {
  entityPrefix: string
  entityName: string
  slice: string
}

export const findDeepSliceEntityTarget = (
  target: ParsedRofdPath,
  importer: ParsedRofdPath,
): DeepSliceEntityTarget | null => {
  if (
    !target.layer ||
    target.layer === "api" ||
    target.layer === "gen" ||
    target.layer === "test" ||
    target.layer === "assets"
  ) {
    return null
  }

  const container = getNearestSliceContainer(target)
  if (!container) return null

  let basePath = container.containerPath
  let slice = container.sliceSegment
  let rest = container.restSegments

  while (STANDARD_SLICES.has(slice) && rest.length >= 2) {
    const entityName = rest[0]
    if (!entityName || entityName === "_") return null

    const entityPrefix = `${basePath}/${slice}/${entityName}`
    const afterEntity = rest.slice(1)

    if (!isPathInsidePrefix(importer.relativePath, entityPrefix)) {
      const isPublicIndex = afterEntity.length === 1 && isIndexFileName(afterEntity[0])
      if (!isPublicIndex) {
        return { entityPrefix, entityName, slice }
      }
      return null
    }

    if (afterEntity.length >= 3 && STANDARD_SLICES.has(afterEntity[0])) {
      basePath = entityPrefix
      slice = afterEntity[0]
      rest = afterEntity.slice(1)
      continue
    }

    return null
  }

  return null
}
