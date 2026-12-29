import type { Context, ESTree } from "vite-plus/lint/plugins"
import { defineRule } from "vite-plus/lint/plugins"

import type { DependencyGraph } from "../../lib/section-order"
import {
  collectBoundIdentifiers,
  getMemberPath,
  isFunctionNode,
  unwrapExpression,
} from "../../lib/ast"
import {
  buildDependencyGraph,
  collectReachable,
  findBlockingSection,
  unwrapDeclaredStatement,
} from "../../lib/section-order"

type SourceCode = Context["sourceCode"]

const SECTION_RANK = {
  imports: 0,
  types: 1,
  props: 2,
  state: 3,
  functions: 4,
  effects: 5,
  exports: 6,
} as const

type Section = keyof typeof SECTION_RANK

const BOUNDARY_SECTIONS: ReadonlySet<Section> = new Set(["imports", "exports"])

interface ImportBinding {
  source: string
  imported: string
}

interface ScriptEnv {
  imports: Map<string, ImportBinding>
  localBindings: Set<string>
}

const DECLARATION_APIS = new Map<string, Section>([
  ["call:rune:$props", "props"],
  ["call:rune:$props.id", "props"],
  ["call:rune:$state", "state"],
  ["call:rune:$state.raw", "state"],
  ["call:rune:$derived", "state"],
  ["call:rune:$derived.by", "state"],
  ["new:import:svelte/reactivity:SvelteMap", "state"],
  ["new:import:svelte/reactivity:SvelteSet", "state"],
  ["call:import:@tanstack/svelte-query:createQuery", "state"],
  ["call:import:@tanstack/svelte-query:createQueries", "state"],
  ["call:import:@tanstack/svelte-query:createInfiniteQuery", "state"],
  ["call:import:@tanstack/svelte-query:createMutation", "state"],
])

const EFFECT_APIS = new Set([
  "call:rune:$effect",
  "call:rune:$effect.pre",
  "call:import:svelte:onMount",
  "call:import:svelte:onDestroy",
])

const getImportedName = (specifier: ESTree.ImportSpecifier): string =>
  specifier.imported.type === "Identifier" ? specifier.imported.name : specifier.imported.value

const collectImportBindings = (statements: ESTree.Statement[]): Map<string, ImportBinding> => {
  const bindings = new Map<string, ImportBinding>()
  for (const statement of statements) {
    if (statement.type !== "ImportDeclaration" || statement.importKind === "type") continue
    if (typeof statement.source.value !== "string") continue
    const source = statement.source.value
    for (const specifier of statement.specifiers) {
      if (specifier.type === "ImportSpecifier" && specifier.importKind !== "type") {
        bindings.set(specifier.local.name, { source, imported: getImportedName(specifier) })
      } else if (specifier.type === "ImportNamespaceSpecifier") {
        bindings.set(specifier.local.name, { source, imported: "*" })
      }
    }
  }
  return bindings
}

// WHY: Read only top-level binding names directly so function parameters never shadow runes outside their scope.
const collectLocalBindings = (
  statements: ESTree.Statement[],
  imports: Map<string, ImportBinding>,
): Set<string> => {
  const names = new Set<string>(imports.keys())
  for (const statement of statements) {
    const inner = unwrapDeclaredStatement(statement)
    if (!inner) continue
    if (inner.type === "ImportDeclaration" && inner.importKind !== "type") {
      for (const specifier of inner.specifiers) {
        if (specifier.type === "ImportDefaultSpecifier") {
          names.add(specifier.local.name)
        }
      }
      continue
    }
    if (inner.type === "FunctionDeclaration" || inner.type === "ClassDeclaration") {
      if (inner.id) names.add(inner.id.name)
      continue
    }
    if (inner.type === "VariableDeclaration") {
      for (const declarator of inner.declarations) {
        for (const name of collectBoundIdentifiers(declarator.id)) {
          names.add(name)
        }
      }
    }
  }
  return names
}

const createScriptEnv = (statements: ESTree.Statement[]): ScriptEnv => {
  const imports = collectImportBindings(statements)
  return {
    imports,
    localBindings: collectLocalBindings(statements, imports),
  }
}

const resolveApiKey = (node: ESTree.Node | null | undefined, env: ScriptEnv): string | null => {
  const unwrapped = unwrapExpression(node)
  if (!unwrapped || (unwrapped.type !== "CallExpression" && unwrapped.type !== "NewExpression")) {
    return null
  }
  const path = getMemberPath(unwrapped.callee)
  if (!path || path.length === 0 || path.length > 2) return null

  const kind = unwrapped.type === "CallExpression" ? "call" : "new"
  const binding = env.imports.get(path[0])

  if (path.length === 1) {
    if (binding && binding.imported !== "*") {
      return `${kind}:import:${binding.source}:${binding.imported}`
    }
    return env.localBindings.has(path[0]) ? null : `${kind}:rune:${path[0]}`
  }

  if (binding) {
    return binding.imported === "*" ? `${kind}:import:${binding.source}:${path[1]}` : null
  }
  return env.localBindings.has(path[0]) ? null : `${kind}:rune:${path[0]}.${path[1]}`
}

const isTypeOnlyExport = (statement: ESTree.ExportNamedDeclaration): boolean => {
  if (statement.exportKind === "type") return true
  if (statement.declaration) {
    return (
      statement.declaration.type === "TSTypeAliasDeclaration" ||
      statement.declaration.type === "TSInterfaceDeclaration"
    )
  }
  return (
    statement.specifiers.length > 0 &&
    statement.specifiers.every((specifier) => specifier.exportKind === "type")
  )
}

const classifyDeclarator = (
  declarator: ESTree.VariableDeclarator,
  kind: ESTree.VariableDeclaration["kind"],
  env: ScriptEnv,
): Section | null => {
  const init = unwrapExpression(declarator.init)
  if (!init) return kind === "let" ? "state" : null
  if (isFunctionNode(init)) return "functions"
  const key = resolveApiKey(init, env)
  return key ? (DECLARATION_APIS.get(key) ?? null) : null
}

type StatementClassifier = (statement: ESTree.Statement, env: ScriptEnv) => Section | null

const STATEMENT_CLASSIFIERS: readonly StatementClassifier[] = [
  (statement) => (statement.type === "ImportDeclaration" ? "imports" : null),
  (statement) =>
    statement.type === "TSTypeAliasDeclaration" || statement.type === "TSInterfaceDeclaration"
      ? "types"
      : null,
  (statement) => {
    if (statement.type === "ExportNamedDeclaration") {
      if (isTypeOnlyExport(statement)) return "types"
      if (statement.declaration || statement.specifiers.length > 0) return "exports"
      return null
    }
    if (statement.type === "ExportAllDeclaration") {
      return statement.exportKind === "type" ? "types" : "exports"
    }
    return statement.type === "ExportDefaultDeclaration" ? "exports" : null
  },
  (statement) => (statement.type === "FunctionDeclaration" ? "functions" : null),
  (statement, env) => {
    if (statement.type !== "ExpressionStatement") return null
    const key = resolveApiKey(statement.expression, env)
    return key && EFFECT_APIS.has(key) ? "effects" : null
  },
  (statement, env) => {
    if (statement.type !== "VariableDeclaration" || statement.declarations.length === 0) return null
    let matched: Section | null = null
    for (const declarator of statement.declarations) {
      const section = classifyDeclarator(declarator, statement.kind, env)
      if (section === null) return null
      if (matched === null) matched = section
      else if (matched !== section) return null
    }
    return matched
  },
]

const classifyStatement = (statement: ESTree.Statement, env: ScriptEnv): Section | null => {
  for (const classifier of STATEMENT_CLASSIFIERS) {
    const section = classifier(statement, env)
    if (section !== null) return section
  }
  return null
}

const describeStatement = (statement: ESTree.Statement): string => {
  if (statement.type !== "VariableDeclaration") return "state"
  const names = statement.declarations.flatMap((declarator) =>
    collectBoundIdentifiers(declarator.id),
  )
  return names.length > 0 ? names.join(", ") : "state"
}

const findReverseStateConsumers = (
  graph: DependencyGraph,
  sections: Array<Section | null>,
): Map<number, number[]> => {
  const canTraverse = (nodeIndex: number): boolean =>
    sections[nodeIndex] === "state" || sections[nodeIndex] === null
  const reverseConsumers = new Map<number, number[]>()

  for (const [consumerIndex] of graph.statements.entries()) {
    if (sections[consumerIndex] !== "state") continue
    const sources = collectReachable(graph, consumerIndex, {
      canTraverse,
      shouldInclude: (nodeIndex) => sections[nodeIndex] === "state",
      stopAt: (nodeIndex) => sections[nodeIndex] === "state",
    })
    for (const sourceIndex of sources) {
      if (sourceIndex <= consumerIndex) continue
      const isCyclic = collectReachable(graph, sourceIndex, {
        canTraverse,
        shouldInclude: (nodeIndex) => nodeIndex === consumerIndex,
        stopAt: (nodeIndex) => nodeIndex === consumerIndex,
      }).has(consumerIndex)
      if (isCyclic) continue
      let list = reverseConsumers.get(sourceIndex)
      if (!list) {
        list = []
        reverseConsumers.set(sourceIndex, list)
      }
      list.push(consumerIndex)
    }
  }
  return reverseConsumers
}

type ScriptViolation =
  | {
      kind: "section"
      node: ESTree.Statement
      current: Section
      previous: Section
    }
  | {
      kind: "state-order"
      node: ESTree.Statement
      source: string
      consumer: string
    }

const findScriptViolation = (
  sourceCode: SourceCode,
  statements: ESTree.Statement[],
): ScriptViolation | null => {
  const env = createScriptEnv(statements)
  const sections = statements.map((statement) => classifyStatement(statement, env))
  const graph = buildDependencyGraph(sourceCode, statements)
  const reverseConsumers = findReverseStateConsumers(graph, sections)

  let maxRank = -1
  for (const [index, node] of statements.entries()) {
    const current = sections[index]
    if (current === null) continue

    if (SECTION_RANK[current] < maxRank) {
      const previous = findBlockingSection(graph, sections, index, SECTION_RANK, {
        nonExemptSections: BOUNDARY_SECTIONS,
      })
      if (previous !== null) {
        return { kind: "section", node, current, previous }
      }
    } else {
      maxRank = SECTION_RANK[current]
    }

    if (current === "state") {
      const consumers = reverseConsumers.get(index)
      if (consumers && consumers.length > 0) {
        const earliestConsumerIdx = Math.min(...consumers)
        return {
          kind: "state-order",
          node,
          source: describeStatement(node),
          consumer: describeStatement(statements[earliestConsumerIdx]),
        }
      }
    }
  }
  return null
}

export const svelteScriptOrderRule = defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Order top-level declarations in Svelte scripts." },
    messages: {
      invalidSectionOrder: "Place {{current}} before {{previous}} in the Svelte script.",
      invalidStateOrder: "Place {{source}} before {{consumer}} in the Svelte script.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        if (!context.filename.endsWith(".svelte")) return
        const violation = findScriptViolation(context.sourceCode, node.body)
        if (!violation) return
        if (violation.kind === "section") {
          context.report({
            node: violation.node,
            messageId: "invalidSectionOrder",
            data: { current: violation.current, previous: violation.previous },
          })
          return
        }
        context.report({
          node: violation.node,
          messageId: "invalidStateOrder",
          data: { source: violation.source, consumer: violation.consumer },
        })
      },
    }
  },
})
