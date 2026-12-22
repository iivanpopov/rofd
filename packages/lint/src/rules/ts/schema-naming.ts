import type { ESTree } from 'vite-plus/lint/plugins'

import { defineRule } from 'vite-plus/lint/plugins'

import { getMemberPath, isFunctionNode, isTopLevel, unwrapExpression } from '../../lib/ast'

const SCHEMA_LIB_NAMES = new Set(['v', 'z', 'valibot', 'zod'])
const SCHEMA_BUILDER_METHODS = new Set([
  'object',
  'strictObject',
  'looseObject',
  'pipe',
  'string',
  'number',
  'boolean',
  'array',
  'union',
  'variant',
  'discriminatedUnion',
  'record',
  'tuple',
  'enum',
  'picklist',
  'intersect',
])

const INFER_TYPE_METHODS = new Set(['InferOutput', 'InferInput', 'infer', 'output', 'input'])

const SCHEMA_FACTORY_NAME = /^create[A-Z].*Schema$/
const SCHEME_TYPO = /Scheme$/

const isSchemaBuilderCall = (node: ESTree.Node | null | undefined): boolean => {
  const unwrapped = unwrapExpression(node)
  if (!unwrapped || unwrapped.type !== 'CallExpression') return false

  const memberPath = getMemberPath(unwrapped.callee)
  if (!memberPath || memberPath.length < 2) return false

  return SCHEMA_LIB_NAMES.has(memberPath[0]) && SCHEMA_BUILDER_METHODS.has(memberPath[1])
}

const isInferredSchemaType = (node: ESTree.TSType): boolean => {
  if (node.type !== 'TSTypeReference') return false
  const name = node.typeName
  if (name.type === 'TSQualifiedName' && name.left.type === 'Identifier') {
    return SCHEMA_LIB_NAMES.has(name.left.name) && INFER_TYPE_METHODS.has(name.right.name)
  }
  if (name.type === 'Identifier') {
    return INFER_TYPE_METHODS.has(name.name)
  }
  return false
}

export const schemaNamingRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Enforce static module-level camelCase `*Schema` declarations, forbid schema factories and `*Scheme` typos, and omit `Schema` from derived types.',
    },
    messages: {
      typoScheme: "Use the `Schema` suffix instead of `Scheme` in '{{name}}'.",
      noSchemaFactory:
        "Schema factory '{{name}}' is forbidden. Declare static module-level `*Schema` constants instead.",
      mustBeTopLevel:
        "Validation schema '{{name}}' must be declared statically at module top level, not inside a function or hook.",
      camelCaseSchemaName: "Validation schema '{{name}}' must use camelCase and end with `Schema`.",
      noSchemaSuffixOnType:
        "Omit the `Schema` suffix on inferred type '{{name}}' (e.g., '{{suggested}}').",
    },
  },
  createOnce(context) {
    return {
      VariableDeclarator(node) {
        if (node.id.type !== 'Identifier') return
        const name = node.id.name

        if (SCHEME_TYPO.test(name)) {
          context.report({
            node: node.id,
            messageId: 'typoScheme',
            data: { name },
          })
          return
        }

        const unwrappedInit = unwrapExpression(node.init)
        if (SCHEMA_FACTORY_NAME.test(name) && isFunctionNode(unwrappedInit)) {
          context.report({
            node: node.id,
            messageId: 'noSchemaFactory',
            data: { name },
          })
          return
        }

        if (isSchemaBuilderCall(node.init)) {
          if (!isTopLevel(node)) {
            context.report({
              node: node.id,
              messageId: 'mustBeTopLevel',
              data: { name },
            })
            return
          }

          if (!/^[a-z][a-zA-Z0-9]*Schema$/.test(name)) {
            context.report({
              node: node.id,
              messageId: 'camelCaseSchemaName',
              data: { name },
            })
          }
        }
      },
      FunctionDeclaration(node) {
        if (!node.id) return
        if (SCHEMA_FACTORY_NAME.test(node.id.name)) {
          context.report({
            node: node.id,
            messageId: 'noSchemaFactory',
            data: { name: node.id.name },
          })
        }
      },
      TSTypeAliasDeclaration(node) {
        const name = node.id.name
        if (SCHEME_TYPO.test(name)) {
          context.report({
            node: node.id,
            messageId: 'typoScheme',
            data: { name },
          })
          return
        }

        if (name.endsWith('Schema') && isInferredSchemaType(node.typeAnnotation)) {
          context.report({
            node: node.id,
            messageId: 'noSchemaSuffixOnType',
            data: {
              name,
              suggested: name.slice(0, -'Schema'.length),
            },
          })
        }
      },
    }
  },
})
