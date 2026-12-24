import type { ESTree } from "vite-plus/lint/plugins"

export type FunctionNode = ESTree.Function | ESTree.ArrowFunctionExpression

export type IdentifierNode = Extract<ESTree.Node, { type: "Identifier" }>

export interface WalkAstVisitor {
  enter?: (node: ESTree.Node, parent: ESTree.Node | null) => boolean | undefined
  leave?: (node: ESTree.Node, parent: ESTree.Node | null) => void
}

export interface FindNodesOptions {
  skipSubtree?: (node: ESTree.Node, parent: ESTree.Node | null) => boolean
}

const SKIP_AST_KEYS = new Set(["parent", "loc", "range", "start", "end", "tokens", "comments"])

export const isAstNode = (value: unknown): value is ESTree.Node =>
  typeof value === "object" &&
  value !== null &&
  "type" in value &&
  typeof (value as { type?: unknown }).type === "string"

export const walkAst = (
  root: ESTree.Node | null | undefined,
  visitor: WalkAstVisitor,
  initialParent: ESTree.Node | null = null,
): void => {
  if (!root) return

  const visit = (node: ESTree.Node, parent: ESTree.Node | null): void => {
    const shouldDescend = visitor.enter?.(node, parent)
    if (shouldDescend === false) {
      visitor.leave?.(node, parent)
      return
    }

    const record = node as unknown as Record<string, unknown>
    for (const key of Object.keys(record)) {
      if (SKIP_AST_KEYS.has(key)) continue
      const child = record[key]
      if (Array.isArray(child)) {
        for (const item of child) {
          if (isAstNode(item)) {
            visit(item, node)
          }
        }
      } else if (isAstNode(child)) {
        visit(child, node)
      }
    }

    visitor.leave?.(node, parent)
  }

  visit(root, initialParent)
}

export const findNodes = <T extends ESTree.Node>(
  root: ESTree.Node | null | undefined,
  predicate: (node: ESTree.Node, parent: ESTree.Node | null) => node is T,
  options?: FindNodesOptions,
): T[] => {
  const matches: T[] = []

  walkAst(root, {
    enter: (node, parent) => {
      if (node !== root && options?.skipSubtree?.(node, parent)) {
        return false
      }
      if (predicate(node, parent)) {
        matches.push(node)
      }
    },
  })

  return matches
}

export const hasNode = (
  root: ESTree.Node | null | undefined,
  predicate: (node: ESTree.Node, parent: ESTree.Node | null) => boolean,
  options?: FindNodesOptions,
): boolean => {
  let found = false

  walkAst(root, {
    enter: (node, parent) => {
      if (found) return false
      if (node !== root && options?.skipSubtree?.(node, parent)) {
        return false
      }
      if (predicate(node, parent)) {
        found = true
        return false
      }
    },
  })

  return found
}

export const isFunctionNode = (node: ESTree.Node | null | undefined): node is FunctionNode =>
  node?.type === "FunctionDeclaration" ||
  node?.type === "FunctionExpression" ||
  node?.type === "ArrowFunctionExpression"

export const getEnclosingFunction = (node: ESTree.Node | null | undefined): FunctionNode | null => {
  let current: ESTree.Node | null = node?.parent ?? null
  while (current) {
    if (isFunctionNode(current)) return current
    current = current.parent ?? null
  }
  return null
}

export const isTopLevel = (node: ESTree.Node | null | undefined): boolean => {
  let current = node?.parent ?? null
  while (current) {
    if (current.type === "Program") return true
    if (
      current.type === "ExportNamedDeclaration" ||
      current.type === "ExportDefaultDeclaration" ||
      current.type === "VariableDeclaration"
    ) {
      current = current.parent ?? null
      continue
    }
    return false
  }
  return false
}

export const unwrapExpression = (
  node: ESTree.Node | null | undefined,
): ESTree.Node | null | undefined => {
  let current = node
  while (current) {
    if (
      current.type === "TSAsExpression" ||
      current.type === "TSSatisfiesExpression" ||
      current.type === "TSNonNullExpression" ||
      current.type === "TSTypeAssertion" ||
      current.type === "ParenthesizedExpression" ||
      current.type === "ChainExpression"
    ) {
      current = current.expression
      continue
    }
    break
  }
  return current
}

export const getStaticKeyName = (node: ESTree.Node | null | undefined): string | null => {
  if (!node) return null
  if (node.type === "Identifier") return node.name
  if (node.type === "Literal" && typeof node.value === "string") return node.value
  if (
    node.type === "TemplateLiteral" &&
    node.expressions.length === 0 &&
    node.quasis.length === 1
  ) {
    return node.quasis[0].value.cooked ?? node.quasis[0].value.raw
  }
  return null
}

export const getMemberPath = (node: ESTree.Node | null | undefined): string[] | null => {
  const unwrapped = unwrapExpression(node)
  if (!unwrapped) return null
  if (unwrapped.type === "Identifier") return [unwrapped.name]
  if (unwrapped.type === "JSXIdentifier") return [unwrapped.name]
  if (unwrapped.type === "MemberExpression" && !unwrapped.computed) {
    const objectPath = getMemberPath(unwrapped.object)
    const propName = getStaticKeyName(unwrapped.property)
    if (!objectPath || !propName) return null
    return [...objectPath, propName]
  }
  if (unwrapped.type === "JSXMemberExpression") {
    const objectPath = getMemberPath(unwrapped.object)
    const propName = unwrapped.property.name
    if (!objectPath) return null
    return [...objectPath, propName]
  }
  return null
}

const isNonReferenceIdentifier = (node: IdentifierNode, parent: ESTree.Node | null): boolean => {
  if (!parent) return false
  if (parent.type === "MemberExpression" && !parent.computed && parent.property === node) {
    return true
  }
  if (parent.type === "Property" && !parent.computed && !parent.shorthand && parent.key === node) {
    return true
  }
  if (parent.type === "MethodDefinition" && !parent.computed && parent.key === node) {
    return true
  }
  if (parent.type === "PropertyDefinition" && !parent.computed && parent.key === node) {
    return true
  }
  if (parent.type === "LabeledStatement" && parent.label === node) {
    return true
  }
  if (
    parent.type === "TSTypeAnnotation" ||
    parent.type === "TSTypeReference" ||
    parent.type === "TSPropertySignature" ||
    parent.type === "TSInterfaceDeclaration" ||
    parent.type === "TSTypeAliasDeclaration"
  ) {
    return true
  }
  return false
}

export const collectReferencedIdentifiers = (root: ESTree.Node | null | undefined): Set<string> => {
  const names = new Set<string>()

  walkAst(root, {
    enter: (node, parent) => {
      if (
        node.type.startsWith("TS") &&
        node.type !== "TSAsExpression" &&
        node.type !== "TSSatisfiesExpression" &&
        node.type !== "TSNonNullExpression" &&
        node.type !== "TSTypeAssertion"
      ) {
        return false
      }
      if (node.type === "Identifier" && !isNonReferenceIdentifier(node, parent)) {
        names.add(node.name)
      }
      if (
        node.type === "JSXIdentifier" &&
        parent?.type === "JSXOpeningElement" &&
        parent.name === node
      ) {
        if (/^[A-Z]/.test(node.name)) {
          names.add(node.name)
        }
      }
    },
  })

  return names
}

export const collectBoundIdentifiers = (pattern: ESTree.Node | null | undefined): string[] => {
  const names: string[] = []
  if (!pattern) return names

  const visit = (node: ESTree.Node | null | undefined): void => {
    if (!node) return
    switch (node.type) {
      case "Identifier":
        names.push(node.name)
        return
      case "RestElement":
        visit(node.argument)
        return
      case "AssignmentPattern":
        visit(node.left)
        return
      case "ArrayPattern":
        for (const element of node.elements) {
          visit(element)
        }
        return
      case "ObjectPattern":
        for (const prop of node.properties) {
          if (prop.type === "RestElement") {
            visit(prop.argument)
          } else {
            visit(prop.value)
          }
        }
        break
      default:
        break
    }
  }

  visit(pattern)
  return names
}
