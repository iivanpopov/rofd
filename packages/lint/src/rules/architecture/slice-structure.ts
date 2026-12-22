import fs from 'node:fs'
import path from 'node:path'

import { defineRule } from 'vite-plus/lint/plugins'

import {
  getNearestSliceContainer,
  isIndexFileName,
  parseRofdPath,
  stripFileExtensions,
} from '../../lib/paths'

const ALLOWED_STANDARD_SLICES = new Set(['components', 'hooks', 'lib', 'constants'])

const FORBIDDEN_DUMP_BASENAMES = new Set([
  'utils',
  'helpers',
  'misc',
  'common',
  'shared',
  'types',
  'constants',
  'enum',
  'enums',
  'schemas',
])

const inspectEntityDirOnDisk = (
  dirPath: string,
): { hasIndex: boolean; isSingleFileFolder: boolean } | null => {
  try {
    if (!fs.existsSync(dirPath)) return null
    const entries = fs.readdirSync(dirPath, { withFileTypes: true }).filter((entry) => {
      return !entry.name.startsWith('.')
    })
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
    type: 'problem',
    docs: {
      description:
        'Enforce the 4 fractal slices (components, hooks, lib, constants), disallow dump filenames, bare grouping folders, and unnecessary single-file folders.',
    },
    messages: {
      invalidSliceName:
        "Invalid slice directory '{{slice}}' inside '{{container}}'. Use only: components, hooks, lib, constants{{extra}}.",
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
        if (parsed.layer === 'gen' || parsed.layer === 'test' || parsed.layer === 'api') return

        const container = getNearestSliceContainer(parsed)
        if (!container) return

        const { sliceSegment, containerKind, containerPath, restSegments } = container

        const isAllowedSlice =
          ALLOWED_STANDARD_SLICES.has(sliceSegment) ||
          (containerKind === 'common' && sliceSegment === 'types') ||
          (containerKind === 'module' && (sliceSegment === 'modules' || sliceSegment === '_'))

        if (!isAllowedSlice) {
          const extra =
            containerKind === 'common' ? ', types' : containerKind === 'module' ? ', modules' : ''
          context.report({
            node,
            messageId: 'invalidSliceName',
            data: {
              slice: sliceSegment,
              container: containerPath,
              extra,
            },
          })
          return
        }

        const fileName = restSegments[restSegments.length - 1]
        if (!fileName) return
        const baseName = stripFileExtensions(fileName)

        if (
          (sliceSegment === 'lib' || sliceSegment === 'constants') &&
          FORBIDDEN_DUMP_BASENAMES.has(baseName)
        ) {
          context.report({
            node,
            messageId: 'forbiddenDumpFilename',
            data: {
              file: fileName,
              slice: sliceSegment,
            },
          })
          return
        }

        if (
          ALLOWED_STANDARD_SLICES.has(sliceSegment) &&
          restSegments.length >= 2 &&
          restSegments[0] !== '_' &&
          parsed.projectRoot &&
          parsed.projectRoot !== '/'
        ) {
          const entityDir = path.join(
            parsed.projectRoot,
            containerPath,
            sliceSegment,
            restSegments[0],
          )
          const inspection = inspectEntityDirOnDisk(entityDir)
          if (!inspection) return

          if (!inspection.hasIndex && !isIndexFileName(fileName)) {
            context.report({
              node,
              messageId: 'missingEntityIndex',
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
              messageId: 'unnecessaryEntityFolder',
              data: {
                dir: restSegments[0],
                slice: sliceSegment,
              },
            })
          }
        }
      },
    }
  },
})
