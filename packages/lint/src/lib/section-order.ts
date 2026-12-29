import type { Context, ESTree } from "vite-plus/lint/plugins"

type SourceCode = Context["sourceCode"]

export interface DependencyGraph {
  statements: ESTree.Statement[]
  /** Edge: consumerIndex -> sourceIndices (declarations read by consumer). */
  dependencies: Map<number, number[]>
}

export interface ReachableOptions {
  canTraverse?: (index: number) => boolean
  shouldInclude?: (index: number) => boolean
  stopAt?: (index: number) => boolean
}

export interface SectionOrderOptions<Section extends string> {
  nonExemptSections?: ReadonlySet<Section>
}

export const unwrapDeclaredStatement = (
  statement: ESTree.Statement,
): ESTree.Statement | ESTree.Declaration | null => {
  if (statement.type === "ExportNamedDeclaration") return statement.declaration ?? null
  if (statement.type === "ExportDefaultDeclaration") {
    return statement.declaration.type === "FunctionDeclaration" ||
      statement.declaration.type === "ClassDeclaration"
      ? statement.declaration
      : null
  }
  return statement
}

const isTypeOnlyReference = (identifier: ESTree.Node, stopAt: ESTree.Node | null): boolean => {
  let child: ESTree.Node = identifier
  let current: ESTree.Node | null = identifier.parent ?? null
  while (current && current !== stopAt) {
    if (
      current.type === "TSAsExpression" ||
      current.type === "TSSatisfiesExpression" ||
      current.type === "TSTypeAssertion"
    ) {
      if (current.typeAnnotation === child) return true
    } else if (current.type === "TSInstantiationExpression") {
      if (current.typeArguments === child) return true
    } else if (current.type !== "TSNonNullExpression" && current.type.startsWith("TS")) {
      return true
    }
    child = current
    current = current.parent ?? null
  }
  return false
}

export const buildDependencyGraph = (
  sourceCode: SourceCode,
  statements: ESTree.Statement[],
): DependencyGraph => {
  const indexByNode = new Map<ESTree.Statement, number>()
  for (const [index, statement] of statements.entries()) {
    indexByNode.set(statement, index)
  }

  const edges = new Map<number, Set<number>>()
  for (const [sourceIndex, statement] of statements.entries()) {
    const inner = unwrapDeclaredStatement(statement)
    if (
      !inner ||
      (inner.type !== "VariableDeclaration" &&
        inner.type !== "FunctionDeclaration" &&
        inner.type !== "ClassDeclaration")
    ) {
      continue
    }

    // WHY: Resolved reads include destructuring defaults and exclude shadowed names and type queries.
    for (const variable of sourceCode.getDeclaredVariables(inner)) {
      for (const reference of variable.references) {
        if (!reference.isRead()) continue
        if (isTypeOnlyReference(reference.identifier, statement.parent ?? null)) continue
        let node: ESTree.Node = reference.identifier
        while (node.parent && node.parent !== statement.parent) node = node.parent
        const consumerIndex = indexByNode.get(node as ESTree.Statement)
        if (consumerIndex === undefined || consumerIndex === sourceIndex) continue
        let deps = edges.get(consumerIndex)
        if (!deps) {
          deps = new Set()
          edges.set(consumerIndex, deps)
        }
        deps.add(sourceIndex)
      }
    }
  }

  const dependencies = new Map<number, number[]>()
  for (const [consumerIndex, sourceSet] of edges.entries()) {
    dependencies.set(consumerIndex, [...sourceSet])
  }
  return { statements, dependencies }
}

export const collectReachable = (
  graph: DependencyGraph,
  start: number,
  options?: ReachableOptions,
): Set<number> => {
  const reached = new Set<number>()
  const visited = new Set<number>([start])
  const stack = [...(graph.dependencies.get(start) ?? [])]

  while (stack.length > 0) {
    const node = stack.pop()
    if (node === undefined || visited.has(node)) continue
    visited.add(node)
    if (options?.canTraverse && !options.canTraverse(node)) continue
    if (!options?.shouldInclude || options.shouldInclude(node)) {
      reached.add(node)
    }
    if (options?.stopAt?.(node)) continue
    for (const next of graph.dependencies.get(node) ?? []) {
      if (!visited.has(next)) stack.push(next)
    }
  }

  return reached
}

export const findBlockingSection = <Section extends string>(
  graph: DependencyGraph,
  sections: Array<Section | null>,
  index: number,
  ranks: Record<Section, number>,
  options?: SectionOrderOptions<Section>,
): Section | null => {
  const current = sections[index]
  if (current === null) return null
  const nonExempt = options?.nonExemptSections
  const isBoundary = (nodeIndex: number): boolean => {
    const section = sections[nodeIndex]
    return section !== null && (nonExempt?.has(section) ?? false)
  }

  // WHY: Precomputing the full reachable set avoids discarding dependencies due to declaration order.
  const required = isBoundary(index)
    ? new Set<number>()
    : collectReachable(graph, index, {
        canTraverse: (nodeIndex) => !isBoundary(nodeIndex),
      })

  for (let i = index - 1; i >= 0; i -= 1) {
    const previous = sections[i]
    if (previous !== null && !required.has(i) && ranks[previous] > ranks[current]) {
      return previous
    }
  }
  return null
}

export const findSectionViolation = <Section extends string>(
  sourceCode: SourceCode,
  statements: ESTree.Statement[],
  ranks: Record<Section, number>,
  classifyStatement: (statement: ESTree.Statement) => Section | null,
  options?: SectionOrderOptions<Section>,
): { node: ESTree.Statement; current: Section; previous: Section } | null => {
  const sections = statements.map(classifyStatement)
  const graph = buildDependencyGraph(sourceCode, statements)
  let maxRank = -1

  for (const [index, node] of statements.entries()) {
    if (node.type === "ReturnStatement") break
    const current = sections[index]
    if (current === null) continue
    if (ranks[current] >= maxRank) {
      maxRank = ranks[current]
      continue
    }

    const previous = findBlockingSection(graph, sections, index, ranks, options)
    if (previous !== null) {
      return { node, current, previous }
    }
  }
  return null
}
