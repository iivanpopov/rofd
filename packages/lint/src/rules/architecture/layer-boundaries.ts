import { defineRule } from 'vite-plus/lint/plugins'

import type { RofdLayer } from '../../lib/paths'

import { createImportSourceVisitor } from '../../lib/imports'
import { parseRofdPath, resolveImportPath } from '../../lib/paths'

const ALLOWED_TARGETS: Record<RofdLayer, ReadonlySet<RofdLayer>> = {
  common: new Set<RofdLayer>(['common']),
  assets: new Set<RofdLayer>(['assets']),
  gen: new Set<RofdLayer>(['gen']),
  api: new Set<RofdLayer>(['common', 'gen', 'api']),
  modules: new Set<RofdLayer>(['common', 'api', 'modules', 'assets', 'gen']),
  app: new Set<RofdLayer>(['common', 'api', 'modules', 'app', 'assets', 'gen']),
  test: new Set<RofdLayer>(['common', 'api', 'modules', 'app', 'assets', 'gen', 'test']),
}

const ENTRY_ALLOWED_TARGETS = new Set<RofdLayer>([
  'common',
  'api',
  'modules',
  'app',
  'assets',
  'gen',
])

export const layerBoundariesRule = defineRule({
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce ROFD unidirectional layer import boundaries (common <- api <- modules <- app).',
    },
    messages: {
      forbiddenLayerImport:
        "Layer '{{from}}' cannot import from '{{to}}' ('{{source}}'). Allowed direction: common <- api <- modules <- app.",
      forbiddenTestImport: "Application source code cannot import from 'test/' ('{{source}}').",
    },
  },
  createOnce(context) {
    return createImportSourceVisitor(({ source, node }) => {
      const importer = parseRofdPath(context.filename)
      if (!importer) return
      if (importer.layer === 'gen' || importer.layer === 'test') return

      const resolved = resolveImportPath(context.filename, source)
      if (!resolved.parsed?.layer) return

      const targetLayer = resolved.parsed.layer

      if (targetLayer === 'test') {
        context.report({
          node,
          messageId: 'forbiddenTestImport',
          data: { source },
        })
        return
      }

      if (importer.isEntryFile) {
        if (!ENTRY_ALLOWED_TARGETS.has(targetLayer)) {
          context.report({
            node,
            messageId: 'forbiddenLayerImport',
            data: { from: 'main', to: targetLayer, source },
          })
        }
        return
      }

      if (!importer.layer) return

      const allowed = ALLOWED_TARGETS[importer.layer]
      if (!allowed.has(targetLayer)) {
        context.report({
          node,
          messageId: 'forbiddenLayerImport',
          data: {
            from: importer.layer,
            to: targetLayer,
            source,
          },
        })
      }
    })
  },
})
