import { defineRule } from "vite-plus/lint/plugins"

import { createImportSourceVisitor } from "../../lib/imports"
import {
  findDeepSliceEntityTarget,
  getModuleRoot,
  isIndexFileName,
  inspectModule,
  parseModuleReference,
  parseRofdPath,
  resolveImportPath,
} from "../../lib/paths"

export const moduleBoundariesRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Enforce public index.ts entry points for modules, submodules, and multi-file slice entities.",
    },
    messages: {
      missingTransitEntry:
        "Import a public entry of transit family '{{module}}' through its own index.ts.",
      deepModuleImport:
        "Deep import '{{source}}' into module '{{module}}' is forbidden. Import through its public index.ts.",
      deepTransitImport:
        "Deep import '{{source}}' into transit module '{{module}}/{{entry}}' is forbidden. Import through its public index.ts.",
      directSubmoduleImport:
        "Cannot import private submodule '{{source}}' directly from outside '{{module}}'. Import through '{{module}}' public index.ts.",
      deepSubmoduleImport:
        "Import submodule '{{submodule}}' through its public index.ts instead of deep path '{{source}}'.",
      deepSliceEntityImport:
        "Deep import '{{source}}' into '{{slice}}/{{entity}}' is forbidden. Import through its public index.ts boundary.",
    },
  },
  createOnce(context) {
    return createImportSourceVisitor(({ source, node }) => {
      const importer = parseRofdPath(context.filename)
      if (!importer) return
      if (importer.layer === "gen" || importer.layer === "test") return

      const resolved = resolveImportPath(context.filename, source)
      if (!resolved.parsed) return

      const targetRoot = getModuleRoot(resolved.parsed)
      const layout = inspectModule(resolved.parsed)
      const transit = layout?.kind === "family"
      if (targetRoot) {
        const targetRef = parseModuleReference(resolved.parsed, transit)
        if (!targetRef) return
        const importerRoot = getModuleRoot(importer)
        const importerRef = parseModuleReference(importer, transit)
        const module = targetRef.modulePath
        const isSameRootModule =
          importer.projectRoot === resolved.parsed.projectRoot && importerRef?.modulePath === module
        const targetEntry = targetRoot.moduleSegments[0]
        const importerEntry = importerRoot?.moduleSegments[0]

        if (transit) {
          if (
            !targetEntry ||
            isIndexFileName(targetEntry) ||
            (targetEntry !== "_" && !layout.entries.has(targetEntry))
          ) {
            context.report({
              node,
              messageId: "missingTransitEntry",
              data: { module },
            })
            return
          }
          if (targetEntry !== "_" && (!isSameRootModule || importerEntry !== targetEntry)) {
            if (targetRef.submodulePath.length > 0 || !targetRef.isIndexEntry) {
              context.report({
                node,
                messageId: "deepTransitImport",
                data: {
                  source,
                  module,
                  entry: targetEntry,
                },
              })
            }
            return
          }
          // WHY: internal-visibility owns access to the shared _/ core.
          if (targetEntry === "_" && !isSameRootModule) return
        }

        if (!isSameRootModule) {
          if (targetRef.submodulePath.length > 0) {
            context.report({
              node,
              messageId: "directSubmoduleImport",
              data: {
                source,
                module,
              },
            })
            return
          }

          if (!targetRef.isIndexEntry) {
            context.report({
              node,
              messageId: "deepModuleImport",
              data: {
                source,
                module,
              },
            })
          }
          return
        }

        const importerSub = importerRef.submodulePath
        const targetSub = targetRef.submodulePath

        let sharedPrefix = 0
        while (
          sharedPrefix < importerSub.length &&
          sharedPrefix < targetSub.length &&
          importerSub[sharedPrefix] === targetSub[sharedPrefix]
        ) {
          sharedPrefix += 1
        }

        if (targetSub.length > sharedPrefix) {
          const depthJump = targetSub.length - sharedPrefix
          const isDirectChildOfImporter = sharedPrefix === importerSub.length && depthJump === 1

          if (!isDirectChildOfImporter || !targetRef.isIndexEntry) {
            context.report({
              node,
              messageId: "deepSubmoduleImport",
              data: {
                source,
                submodule: targetSub.at(-1),
              },
            })
          }
          return
        }
      }

      const deepEntity = findDeepSliceEntityTarget(resolved.parsed, importer, transit)
      if (deepEntity) {
        context.report({
          node,
          messageId: "deepSliceEntityImport",
          data: {
            source,
            slice: deepEntity.slice,
            entity: deepEntity.entityName,
          },
        })
      }
    })
  },
})
