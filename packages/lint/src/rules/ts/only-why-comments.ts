import { defineRule } from 'vite-plus/lint/plugins'

const WHY_COMMENT = /^\s*WHY:\s*\S/

const DIRECTIVE_PATTERNS = [
  /^\s*@ts-(?:expect-error|ignore|nocheck|check)\b/,
  /^\s*(?:oxlint|eslint|biome|prettier|oxfmt)-(?:disable|enable|ignore)\b/,
  /^\s*(?:v8|c8|istanbul)\s+ignore\b/,
  /^\s*@vite-ignore\b/,
  /^\s*\/\s*<reference\b/,
]

const isAllowedComment = (value: string): boolean => {
  if (WHY_COMMENT.test(value)) return true
  return DIRECTIVE_PATTERNS.some((pattern) => pattern.test(value))
}

export const onlyWhyCommentsRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Allow only `// WHY: <reason>` (or `{/* WHY: <reason> */}`) comments and compiler/linter directives; disallow noise comments and JSDoc.',
    },
    messages: {
      onlyWhyComment:
        "Only '// WHY: <reason>' (or '{/* WHY: <reason> */}') comments are allowed; remove noise comments and JSDoc.",
    },
  },
  createOnce(context) {
    return {
      Program() {
        const comments = context.sourceCode.getAllComments()
        for (const comment of comments) {
          if (isAllowedComment(comment.value)) continue
          context.report({
            loc: comment.loc,
            messageId: 'onlyWhyComment',
          })
        }
      },
    }
  },
})
