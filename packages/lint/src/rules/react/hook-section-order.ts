import type { ESTree } from "vite-plus/lint/plugins"
import { defineRule } from "vite-plus/lint/plugins"

import type { FunctionNode } from "../../lib/ast"
import {
  collectBoundIdentifiers,
  collectReferencedIdentifiers,
  getStaticKeyName,
  isFunctionNode,
  unwrapExpression,
} from "../../lib/ast"
import {
  classifyHookCall,
  getHookCallName,
  isHookName,
  isModelGroupKey,
  isReactComponentFunction,
} from "../../lib/react"

const SECTION_RANK = {
  model: 0,
  i18n: 1,
  router: 2,
  state: 3,
  query: 4,
  form: 5,
  derived: 6,
  handler: 7,
  effect: 8,
} as const

type OrderedSection = keyof typeof SECTION_RANK

const SECTION_LABEL: Record<OrderedSection, string> = {
  model: "model hook",
  i18n: "i18n hook",
  router: "router hook",
  state: "state/ref hook",
  query: "query/mutation hook",
  form: "form hook",
  derived: "derived value",
  handler: "handler/helper",
  effect: "effect",
}

interface ClassifiedStatement {
  stmt: ESTree.Statement
  section: OrderedSection | null
  rank: number | null
  bounds: Set<string>
  refs: Set<string>
}

const isModelDestructuringDeclarator = (decl: ESTree.VariableDeclarator): boolean => {
  if (decl.id.type !== "ObjectPattern" || decl.id.properties.length === 0) return false
  const init = unwrapExpression(decl.init)
  if (init?.type !== "CallExpression") return false
  if (!getHookCallName(init)) return false
  return decl.id.properties.every((prop) => {
    if (prop.type !== "Property") return false
    const key = getStaticKeyName(prop.key)
    return key !== null && isModelGroupKey(key)
  })
}

const classifyStatement = (stmt: ESTree.Statement): OrderedSection | null => {
  if (stmt.type === "ExpressionStatement") {
    const expr = unwrapExpression(stmt.expression)
    if (expr?.type === "CallExpression") {
      const kind = classifyHookCall(expr)
      if (kind === "effect") return "effect"
      if (
        kind === "router" ||
        kind === "state" ||
        kind === "query" ||
        kind === "form" ||
        kind === "i18n"
      ) {
        return kind
      }
    }
    return null
  }

  if (stmt.type === "VariableDeclaration" && stmt.declarations.length === 1) {
    const decl = stmt.declarations[0]
    if (isModelDestructuringDeclarator(decl)) return "model"

    const init = unwrapExpression(decl.init)
    if (!init) return null

    if (init.type === "CallExpression") {
      const kind = classifyHookCall(init)
      if (kind === "other-hook") return null
      if (kind !== "other") return kind
      if (decl.id.type === "Identifier" && /^handle[A-Z]/.test(decl.id.name)) {
        return "handler"
      }
      return "derived"
    }

    if (isFunctionNode(init)) return "handler"
    return "derived"
  }

  if (stmt.type === "FunctionDeclaration") {
    return "handler"
  }

  return null
}

const dependsOnIndex = (
  items: ClassifiedStatement[],
  laterIndex: number,
  earlierIndex: number,
): boolean => {
  const visited = new Set<number>()
  const queue: number[] = [laterIndex]

  while (queue.length > 0) {
    const currentIndex = queue.pop()
    if (currentIndex === undefined) continue
    const current = items[currentIndex]

    for (let i = currentIndex - 1; i >= earlierIndex; i -= 1) {
      if (visited.has(i)) continue
      const candidate = items[i]
      let hasEdge = false
      for (const bound of candidate.bounds) {
        if (current.refs.has(bound)) {
          hasEdge = true
          break
        }
      }
      if (hasEdge) {
        if (i === earlierIndex) return true
        visited.add(i)
        queue.push(i)
      }
    }
  }

  return false
}

export const hookSectionOrderRule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce the canonical section order inside React components and custom hooks (model -> i18n -> router -> state/ref -> query/mutation -> form -> derived -> handlers -> effects -> return).",
    },
    messages: {
      invalidSectionOrder:
        "Section '{{current}}' should appear before '{{previous}}' (order: model -> i18n -> router -> state/ref -> query/mutation -> form -> derived -> handlers -> effects -> return).",
    },
  },
  createOnce(context) {
    const checkBody = (fn: FunctionNode, name: string): void => {
      if (fn.body?.type !== "BlockStatement") return
      const isTarget = isHookName(name) || isReactComponentFunction(fn, name)
      if (!isTarget) return

      const statements = fn.body.body
      const classified: ClassifiedStatement[] = statements.map((stmt: ESTree.Statement) => {
        const section = classifyStatement(stmt)
        const bounds = new Set<string>()
        let refs = new Set<string>()

        if (stmt.type === "VariableDeclaration") {
          for (const decl of stmt.declarations) {
            for (const bound of collectBoundIdentifiers(decl.id)) {
              bounds.add(bound)
            }
            if (decl.init) {
              for (const ref of collectReferencedIdentifiers(decl.init)) {
                refs.add(ref)
              }
            }
          }
        } else if (stmt.type === "FunctionDeclaration" && stmt.id) {
          bounds.add(stmt.id.name)
          refs = collectReferencedIdentifiers(stmt.body)
        } else {
          refs = collectReferencedIdentifiers(stmt)
        }

        return {
          stmt,
          section,
          rank: section ? SECTION_RANK[section] : null,
          bounds,
          refs,
        }
      })

      let maxRank = -1
      let maxSection: OrderedSection | null = null
      let maxIndex = -1

      for (let i = 0; i < classified.length; i += 1) {
        const item = classified[i]
        if (item.stmt.type === "ReturnStatement") break
        if (item.rank === null || item.section === null) continue

        if (item.rank < maxRank && maxSection !== null) {
          // WHY: moving a dependency before its first use is allowed when a later statement depends on it
          const justifiedByDependency = maxIndex >= 0 && dependsOnIndex(classified, i, maxIndex)

          if (!justifiedByDependency) {
            context.report({
              node: item.stmt,
              messageId: "invalidSectionOrder",
              data: {
                current: SECTION_LABEL[item.section],
                previous: SECTION_LABEL[maxSection],
              },
            })
            return
          }
          continue
        }

        if (item.rank > maxRank) {
          maxRank = item.rank
          maxSection = item.section
          maxIndex = i
        }
      }
    }

    return {
      VariableDeclarator(node) {
        if (node.id.type !== "Identifier") return
        const init = unwrapExpression(node.init)
        if (!isFunctionNode(init)) return
        checkBody(init, node.id.name)
      },
      FunctionDeclaration(node) {
        if (!node.id) return
        checkBody(node, node.id.name)
      },
    }
  },
})
