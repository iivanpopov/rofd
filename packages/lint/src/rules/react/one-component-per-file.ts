import type { ESTree } from 'vite-plus/lint/plugins'

import { defineRule } from 'vite-plus/lint/plugins'

import { isFunctionNode, unwrapExpression } from '../../lib/ast'
import { isComponentName, isReactComponentFunction } from '../../lib/react'

export const oneComponentPerFileRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Allow at most one exported React component per file (compound components exported as a single namespace object count as one).',
    },
    messages: {
      multipleExportedComponents:
        "File exports multiple React components ('{{first}}' and '{{name}}'). Define one component per file or export compound parts under a single namespace object.",
    },
  },
  createOnce(context) {
    let localComponents = new Set<string>()
    let exportedComponents: { name: string; node: ESTree.Node }[] = []

    const registerExportedComponent = (name: string, node: ESTree.Node): void => {
      if (exportedComponents.some((entry) => entry.name === name)) return
      exportedComponents.push({ name, node })
    }

    const isCompoundNamespaceObject = (
      name: string,
      init: ESTree.Node | null | undefined,
    ): boolean => {
      if (!isComponentName(name)) return false
      const unwrapped = unwrapExpression(init)
      if (!unwrapped || unwrapped.type !== 'ObjectExpression') return false
      if (unwrapped.properties.length === 0) return false
      return unwrapped.properties.some(
        (prop) =>
          prop.type === 'Property' &&
          prop.value.type === 'Identifier' &&
          localComponents.has(prop.value.name),
      )
    }

    return {
      Program() {
        localComponents = new Set<string>()
        exportedComponents = []
      },
      VariableDeclarator(node) {
        if (node.id.type !== 'Identifier') return
        const init = unwrapExpression(node.init)
        if (!isFunctionNode(init)) return
        if (isReactComponentFunction(init, node.id.name)) {
          localComponents.add(node.id.name)
        }
      },
      FunctionDeclaration(node) {
        if (!node.id) return
        if (isReactComponentFunction(node, node.id.name)) {
          localComponents.add(node.id.name)
        }
      },
      'Program:exit'(programNode) {
        for (const stmt of programNode.body) {
          if (stmt.type !== 'ExportNamedDeclaration') continue
          if (stmt.source) continue

          if (stmt.declaration?.type === 'VariableDeclaration') {
            for (const decl of stmt.declaration.declarations) {
              if (decl.id.type !== 'Identifier') continue
              const name = decl.id.name
              if (localComponents.has(name) || isCompoundNamespaceObject(name, decl.init)) {
                registerExportedComponent(name, decl.id)
              }
            }
          } else if (stmt.declaration?.type === 'FunctionDeclaration' && stmt.declaration.id) {
            const name = stmt.declaration.id.name
            if (localComponents.has(name)) {
              registerExportedComponent(name, stmt.declaration.id)
            }
          } else {
            for (const specifier of stmt.specifiers) {
              if (specifier.exportKind === 'type') continue
              if (
                specifier.local.type === 'Identifier' &&
                localComponents.has(specifier.local.name)
              ) {
                const exportedName =
                  specifier.exported.type === 'Identifier'
                    ? specifier.exported.name
                    : specifier.local.name
                registerExportedComponent(exportedName, specifier)
              }
            }
          }
        }

        if (exportedComponents.length > 1) {
          const first = exportedComponents[0].name
          for (let i = 1; i < exportedComponents.length; i += 1) {
            context.report({
              node: exportedComponents[i].node,
              messageId: 'multipleExportedComponents',
              data: {
                first,
                name: exportedComponents[i].name,
              },
            })
          }
        }
      },
    }
  },
})
