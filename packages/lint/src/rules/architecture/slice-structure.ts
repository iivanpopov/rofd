import fs from "node:fs"
import path from "node:path"

import { defineRule } from "vite-plus/lint/plugins"

import {
  getSliceContainers,
  STANDARD_SLICES,
  isIndexFileName,
  inspectModule,
  parseRofdPath,
  stripFileExtensions,
} from "../../lib/paths"
import { kitSourceBasename } from "../../lib/sveltekit"

const FORBIDDEN_DUMP_BASENAMES = new Set([
  "utils",
  "helpers",
  "misc",
  "common",
  "shared",
  "types",
  "constants",
  "enum",
  "enums",
  "schemas",
])

const inspectEntityDirOnDisk = (
  dirPath: string,
): { hasIndex: boolean; isSingleFileFolder: boolean } | null => {
  try {
    if (!fs.existsSync(dirPath)) return null
    const entries = fs
      .readdirSync(dirPath, { withFileTypes: true })
      .filter((entry) => !entry.name.startsWith("."))
    const hasIndex = entries.some((entry) => !entry.isDirectory() && isIndexFileName(entry.name))
    const nonIndexEntries = entries.filter(
      (entry) => entry.isDirectory() || !isIndexFileName(entry.name),
    )
    const hasSubdir = nonIndexEntries.some((entry) => entry.isDirectory())
    const isSingleFileFolder = hasIndex && !hasSubdir && nonIndexEntries.length <= 1
    return { hasIndex, isSingleFileFolder }
  } catch {
    return null
  }
}

export const sliceStructureRule = defineRule({
  meta: {
    schema: [{ enum: ["react", "sveltekit"] }],
    type: "problem",
    docs: {
      description:
        "Validate route modules and fractal slices (components, hooks, lib, constants), disallow dump filenames, bare grouping folders, and unnecessary single-file folders.",
    },
    messages: {
      legacyModulesDirectory:
        "Move 'src/modules/' entries to the nearest shared route's '_/modules/' and use the route alias.",
      missingModuleIndex:
        "Module '{{module}}' needs a root index.ts or a public entry directory with its own index.ts.",
      invalidTransitEntry:
        "Directory '{{entry}}' in family '{{module}}' must be a public entry with its own index.ts. Put shared internals under _/.",
      invalidSliceName:
        "Invalid slice directory '{{slice}}' inside '{{container}}'. Use components, lib, constants{{extra}}.",
      forbiddenDumpFilename:
        "Dump filename '{{file}}' is forbidden inside '{{slice}}/'. Name files by a concrete narrow topic.",
      missingEntityIndex:
        "Directory '{{dir}}' inside '{{slice}}/' must define an index.ts public entry point (bare grouping folders are forbidden).",
      unnecessaryEntityFolder:
        "Single-file entity '{{dir}}' inside '{{slice}}/' should be a flat file instead of a folder with index.ts.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const parsed = parseRofdPath(context.filename)
        if (!parsed) return
        if (parsed.layer === "gen" || parsed.layer === "test" || parsed.layer === "api") return

        if (parsed.relativePath.startsWith("src/modules/")) {
          context.report({ node, messageId: "legacyModulesDirectory" })
          return
        }

        const layout = inspectModule(parsed)
        const [module, entry] = parsed.segments
        if (
          (layout?.kind === "missing" && entry) ||
          (parsed.layer === "modules" && module && !entry && !isIndexFileName(module))
        ) {
          context.report({ node, messageId: "missingModuleIndex", data: { module } })
          return
        }
        const transit = layout?.kind === "family"
        if (transit && entry && entry !== "_" && !layout.entries.has(entry)) {
          context.report({ node, messageId: "invalidTransitEntry", data: { module, entry } })
          return
        }
        for (const container of getSliceContainers(parsed, transit)) {
          const { sliceSegment, containerKind, containerPath, restSegments } = container

          const isAllowedSlice =
            (STANDARD_SLICES.has(sliceSegment) &&
              (sliceSegment !== "hooks" || context.options[0] === "react")) ||
            (containerKind === "common" && sliceSegment === "types") ||
            (containerKind === "module" && (sliceSegment === "modules" || sliceSegment === "_"))

          if (!isAllowedSlice) {
            let extra = ""
            if (containerKind === "common") extra = ", types"
            else if (containerKind === "module") extra = ", modules"
            if (context.options[0] === "react") extra += ", hooks"
            context.report({
              node,
              messageId: "invalidSliceName",
              data: {
                slice: sliceSegment,
                container: containerPath,
                extra,
              },
            })
            return
          }

          const fileName = restSegments.at(-1)
          if (!fileName) return
          const kitName =
            context.options[0] === "sveltekit" ? kitSourceBasename(fileName) : undefined
          const baseName = kitName ?? stripFileExtensions(fileName)

          if (
            restSegments.length <= 2 &&
            (sliceSegment === "lib" || sliceSegment === "constants") &&
            FORBIDDEN_DUMP_BASENAMES.has(baseName)
          ) {
            context.report({
              node,
              messageId: "forbiddenDumpFilename",
              data: {
                file: fileName,
                slice: sliceSegment,
              },
            })
            return
          }

          if (
            STANDARD_SLICES.has(sliceSegment) &&
            restSegments.length >= 2 &&
            restSegments[0] !== "_" &&
            parsed.projectRoot &&
            parsed.projectRoot !== "/"
          ) {
            const entityDir = path.join(
              parsed.projectRoot,
              containerPath,
              sliceSegment,
              restSegments[0],
            )
            const inspection = inspectEntityDirOnDisk(entityDir)
            if (!inspection) continue

            if (!inspection.hasIndex) {
              context.report({
                node,
                messageId: "missingEntityIndex",
                data: {
                  dir: restSegments[0],
                  slice: sliceSegment,
                },
              })
              return
            }

            if (
              inspection.isSingleFileFolder &&
              restSegments.length === 2 &&
              isIndexFileName(fileName)
            ) {
              context.report({
                node,
                messageId: "unnecessaryEntityFolder",
                data: {
                  dir: restSegments[0],
                  slice: sliceSegment,
                },
              })
            }
          }
        }
      },
    }
  },
})
