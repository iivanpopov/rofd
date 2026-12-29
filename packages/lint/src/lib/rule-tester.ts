import type { ESTree, Rule } from "vite-plus/lint/plugins"
import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

RuleTester.describe = describe
RuleTester.it = it

export const createRuleTester = (config?: RuleTester.Config): RuleTester =>
  new RuleTester({
    languageOptions: {
      parserOptions: {
        lang: "tsx",
      },
    },
    ...config,
  })

export const parseTestAst = (code: string, filename = "/project/src/file.tsx"): ESTree.Program => {
  let capturedProgram: ESTree.Program | null = null

  const prevDescribe = RuleTester.describe
  const prevIt = RuleTester.it

  RuleTester.describe = (_name, fn) => {
    fn()
  }
  RuleTester.it = (_name, fn) => {
    fn()
  }

  try {
    const captureRule: Rule = {
      createOnce() {
        return {
          Program(node) {
            capturedProgram = node
          },
        }
      },
    }

    const tester = new RuleTester({
      languageOptions: {
        parserOptions: {
          lang: "tsx",
        },
      },
    })

    tester.run("capture-ast", captureRule, {
      valid: [{ code, filename }],
      invalid: [],
    })
  } finally {
    RuleTester.describe = prevDescribe
    RuleTester.it = prevIt
  }

  if (!capturedProgram) {
    throw new Error("Failed to capture Program AST from test code")
  }

  return capturedProgram
}

// WHY: RuleTester selects the parser by extension. Oxlint parses TypeScript before passing the .svelte filename to the rule.
export const withSvelteFilename = (rule: Rule): Rule => ({
  meta: rule.meta,
  createOnce(context) {
    if (!("createOnce" in rule)) throw new Error("Expected a createOnce rule")
    return rule.createOnce(
      Object.create(context, {
        filename: { get: () => context.filename.replace(/\.svelte\.tsx$/, ".svelte") },
      }),
    )
  },
})
