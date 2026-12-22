import type { ESTree } from 'vite-plus/lint/plugins'

import { defineRule } from 'vite-plus/lint/plugins'

const formatSpecifier = (specifier: ESTree.ExportSpecifier, sourceCodeText: string): string => {
  const localText = sourceCodeText.slice(specifier.local.range[0], specifier.local.range[1])
  const exportedText = sourceCodeText.slice(
    specifier.exported.range[0],
    specifier.exported.range[1],
  )
  if (localText === exportedText) return localText
  return `${localText} as ${exportedText}`
}

export const noInlineTypeExportRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Disallow inline `type` modifiers inside named export lists; use separate `export type { ... }` statements.',
    },
    fixable: 'code',
    messages: {
      noInlineTypeExport:
        'Avoid inline `type` specifier in `export { ... }`. Use a separate `export type { ... }` statement instead.',
    },
  },
  createOnce(context) {
    return {
      ExportNamedDeclaration(node) {
        if (node.exportKind === 'type') return
        if (node.specifiers.length === 0) return

        const typeSpecifiers = node.specifiers.filter(
          (specifier) => specifier.exportKind === 'type',
        )
        if (typeSpecifiers.length === 0) return

        const valueSpecifiers = node.specifiers.filter(
          (specifier) => specifier.exportKind !== 'type',
        )

        const fullText = context.sourceCode.text
        const nodeText = fullText.slice(node.range[0], node.range[1])
        const hasSemi = nodeText.trimEnd().endsWith(';')
        const semi = hasSemi ? ';' : ''

        const fromClause = node.source
          ? ` from ${fullText.slice(node.source.range[0], node.source.range[1])}`
          : ''

        context.report({
          node,
          messageId: 'noInlineTypeExport',
          fix(fixer) {
            const typeList = typeSpecifiers
              .map((specifier) => formatSpecifier(specifier, fullText))
              .join(', ')

            if (valueSpecifiers.length === 0) {
              return fixer.replaceText(node, `export type { ${typeList} }${fromClause}${semi}`)
            }

            const valueList = valueSpecifiers
              .map((specifier) => formatSpecifier(specifier, fullText))
              .join(', ')

            return fixer.replaceText(
              node,
              `export { ${valueList} }${fromClause}${semi}\nexport type { ${typeList} }${fromClause}${semi}`,
            )
          },
        })
      },
    }
  },
})
