import { defineRule } from "vite-plus/lint/plugins"

import { createImportSourceVisitor } from "../../lib/imports"
import {
  findDeepSliceEntityTarget,
  isIndexFileName,
  inspectModule,
  moduleImportPath,
  parseModuleReference,
  parseRofdPath,
  resolveImportPath,
} from "../../lib/paths"

export const moduleBoundariesRule = defineRule({
  meta: {
    schema: [{ enum: ["sveltekit"] }],
    type: "problem",
    docs: {
      description:
        "Enforce public index.ts entry points for modules, submodules, and multi-file slice entities.",
    },
    messages: {
      missingTransitEntry:
        "Import a public entry of transit family '{{module}}' through its own index.ts.",
      deepModuleImport:
        "Deep import '{{source}}' into module '{{module}}' is forbidden. Import from '{{path}}' instead.",
      deepTransitImport:
        "Deep import '{{source}}' into transit module '{{module}}/{{entry}}' is forbidden. Import from '{{path}}' instead.",
      directSubmoduleImport:
        "Cannot import private submodule '{{source}}' directly from outside '{{module}}'. Import through '{{path}}'.",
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

      const layout = inspectModule(resolved.parsed)
      const transit = layout?.kind === "family"
      if (resolved.parsed.layer === "modules") {
        const targetRef = parseModuleReference(resolved.parsed, transit)
        if (!targetRef) return
        const importerRef = parseModuleReference(importer, transit)
        const module = targetRef.modulePath
        const isSameRootModule = importerRef?.modulePath === module

        if (transit) {
          const entry = resolved.parsed.segments[1]
          if (!entry || isIndexFileName(entry) || (entry !== "_" && !layout.entries.has(entry))) {
            context.report({
              node,
              messageId: "missingTransitEntry",
              data: { module },
            })
            return
          }
          if (entry !== "_" && (!isSameRootModule || importer.segments[1] !== entry)) {
            if (targetRef.submodulePath.length > 0 || !targetRef.isIndexEntry) {
              context.report({
                node,
                messageId: "deepTransitImport",
                data: {
                  source,
                  module,
                  entry,
                  path: moduleImportPath(`${module}/${entry}`, context.options[0] === "sveltekit"),
                },
              })
            }
            return
          }
          // WHY: internal-visibility owns access to the shared _/ core.
          if (entry === "_" && !isSameRootModule) return
        }

        if (!isSameRootModule) {
          if (targetRef.submodulePath.length > 0) {
            context.report({
              node,
              messageId: "directSubmoduleImport",
              data: {
                source,
                path: moduleImportPath(module, context.options[0] === "sveltekit"),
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
                path: moduleImportPath(module, context.options[0] === "sveltekit"),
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
