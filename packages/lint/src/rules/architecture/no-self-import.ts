import { defineRule } from "vite-plus/lint/plugins"

import { createImportSourceVisitor } from "../../lib/imports"
import {
  getModuleRoot,
  getSliceContainers,
  inspectModule,
  isIndexFileName,
  isPathInsidePrefix,
  parseModuleReference,
  parseRofdPath,
  resolveImportPath,
  STANDARD_SLICES,
} from "../../lib/paths"

const isEntityPublicIndexPath = (relativePath: string, entityPrefix: string): boolean => {
  if (relativePath === entityPrefix) return true
  if (!relativePath.startsWith(`${entityPrefix}/`)) return false
  const rest = relativePath.slice(entityPrefix.length + 1)
  return !rest.includes("/") && isIndexFileName(rest)
}

export const noSelfImportRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow files inside a module or multi-file slice entity from importing their own public index.ts.",
    },
    messages: {
      selfImport:
        "File inside '{{owner}}' cannot import its own public entry '{{source}}'. Import the concrete internal file directly.",
    },
  },
  createOnce(context) {
    return createImportSourceVisitor(({ source, node }) => {
      const importer = parseRofdPath(context.filename)
      if (!importer || importer.layer === "gen" || importer.layer === "test") return

      const resolved = resolveImportPath(context.filename, source)
      const target = resolved.parsed
      if (!target) return

      const importerRoot = getModuleRoot(importer)
      const targetRoot = getModuleRoot(target)
      const transit = inspectModule(importer)?.kind === "family"
      if (importerRoot && targetRoot && importer.projectRoot === target.projectRoot) {
        const importerRef = parseModuleReference(importer, transit)
        const targetRef = parseModuleReference(target, transit)
        if (importerRef && targetRef && importerRef.modulePath === targetRef.modulePath) {
          const sameTransitEntry =
            !transit || importerRoot.moduleSegments[0] === targetRoot.moduleSegments[0]
          if (sameTransitEntry && !importerRef.isIndexEntry && targetRef.isIndexEntry) {
            const importerSub = importerRef.submodulePath
            const targetSub = targetRef.submodulePath
            const isOwnOrAncestorSubmodule =
              targetSub.length <= importerSub.length &&
              targetSub.every((segment, index) => importerSub[index] === segment)

            if (isOwnOrAncestorSubmodule) {
              context.report({
                node,
                messageId: "selfImport",
                data: { owner: importerRef.modulePath, source },
              })
              return
            }
          }
        }
      }

      for (const container of getSliceContainers(importer, transit)) {
        if (!STANDARD_SLICES.has(container.sliceSegment) || container.restSegments.length < 2) {
          continue
        }
        const entityPrefix = `${container.containerPath}/${container.sliceSegment}/${container.restSegments[0]}`
        if (!isPathInsidePrefix(importer.relativePath, entityPrefix)) continue
        if (isEntityPublicIndexPath(importer.relativePath, entityPrefix)) continue

        if (isEntityPublicIndexPath(target.relativePath, entityPrefix)) {
          context.report({
            node,
            messageId: "selfImport",
            data: { owner: entityPrefix, source },
          })
          return
        }
      }
    })
  },
})
