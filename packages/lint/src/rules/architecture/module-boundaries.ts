import fs from 'node:fs'
import path from 'node:path'

import { defineRule } from 'vite-plus/lint/plugins'

import { createImportSourceVisitor } from '../../lib/imports'
import {
  findDeepSliceEntityTarget,
  isIndexFileName,
  parseModuleReference,
  parseRofdPath,
  resolveImportPath,
} from '../../lib/paths'

interface ModuleBoundariesOptions {
  transitModules?: string[]
}

const isTransitFamily = (
  projectRoot: string,
  moduleName: string,
  configured: ReadonlySet<string>,
): boolean => {
  if (configured.has(moduleName)) return true
  if (!projectRoot || projectRoot === '/') return false
  const internalDir = path.join(projectRoot, 'src', 'modules', moduleName, '_')
  try {
    return fs.existsSync(internalDir)
  } catch {
    return false
  }
}

export const moduleBoundariesRule = defineRule({
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce public index.ts entry points for modules, submodules, and multi-file slice entities.',
    },
    schema: [
      {
        type: 'object',
        properties: {
          transitModules: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      deepModuleImport:
        "Deep import '{{source}}' into module '{{module}}' is forbidden. Import from '#modules/{{module}}' instead.",
      deepTransitImport:
        "Deep import '{{source}}' into transit module '{{module}}/{{entry}}' is forbidden. Import from '#modules/{{module}}/{{entry}}' instead.",
      directSubmoduleImport:
        "Cannot import private submodule '{{source}}' directly from outside '{{module}}'. Import through '#modules/{{module}}'.",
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
      if (importer.layer === 'gen' || importer.layer === 'test') return

      const resolved = resolveImportPath(context.filename, source)
      if (!resolved.parsed) return

      if (resolved.parsed.layer === 'modules') {
        const targetRef = parseModuleReference(resolved.parsed)
        if (!targetRef) return

        const rawOptions = (context.options[0] ?? {}) as ModuleBoundariesOptions
        const transitSet = new Set(rawOptions.transitModules ?? [])

        if (isTransitFamily(importer.projectRoot, targetRef.moduleName, transitSet)) {
          const importerRef = parseModuleReference(importer)
          const isSameFamily = importerRef?.moduleName === targetRef.moduleName
          const entrySegment = targetRef.innerSegments[0]
          if (!entrySegment || entrySegment === '_') return

          const isSameEntry = isSameFamily && importerRef.innerSegments[0] === entrySegment

          if (isSameEntry) {
            const deepEntity = findDeepSliceEntityTarget(resolved.parsed, importer)
            if (deepEntity) {
              context.report({
                node,
                messageId: 'deepSliceEntityImport',
                data: {
                  source,
                  slice: deepEntity.slice,
                  entity: deepEntity.entityName,
                },
              })
            }
            return
          }

          const afterEntry = targetRef.innerSegments.slice(1)
          const isEntryPublic =
            afterEntry.length === 0 || (afterEntry.length === 1 && isIndexFileName(afterEntry[0]))

          if (!isEntryPublic) {
            context.report({
              node,
              messageId: 'deepTransitImport',
              data: {
                source,
                module: targetRef.moduleName,
                entry: entrySegment,
              },
            })
          }
          return
        }

        const importerRef = parseModuleReference(importer)
        const isSameRootModule = importerRef?.moduleName === targetRef.moduleName

        if (!isSameRootModule) {
          if (targetRef.submodulePath.length > 0) {
            context.report({
              node,
              messageId: 'directSubmoduleImport',
              data: {
                source,
                module: targetRef.moduleName,
              },
            })
            return
          }

          if (!targetRef.isIndexEntry) {
            context.report({
              node,
              messageId: 'deepModuleImport',
              data: {
                source,
                module: targetRef.moduleName,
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
              messageId: 'deepSubmoduleImport',
              data: {
                source,
                submodule: targetSub[targetSub.length - 1],
              },
            })
          }
          return
        }
      }

      const deepEntity = findDeepSliceEntityTarget(resolved.parsed, importer)
      if (deepEntity) {
        context.report({
          node,
          messageId: 'deepSliceEntityImport',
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
