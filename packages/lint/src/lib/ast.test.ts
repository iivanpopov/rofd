import type { ESTree } from "vite-plus/lint/plugins"
import { expect, it } from "vite-plus/test"

import {
  collectBoundIdentifiers,
  collectReferencedIdentifiers,
  findNodes,
  getEnclosingFunction,
  getMemberPath,
  getStaticKeyName,
  hasNode,
  isFunctionNode,
  isTopLevel,
  unwrapExpression,
  walkAst,
} from "./ast"
import { parseTestAst } from "./rule-tester"

it("Should visit nodes depth-first and prune subtrees when enter returns false", () => {
  const program = parseTestAst(`
    const outer = 1
    const fn = () => {
      const inner = 2
      return inner
    }
  `)

  const visitedTypes: string[] = []
  walkAst(program, {
    enter: (node) => {
      visitedTypes.push(node.type)
      if (node.type === "ArrowFunctionExpression") return false
    },
  })

  expect(visitedTypes).toContain("ArrowFunctionExpression")
  expect(visitedTypes).not.toContain("ReturnStatement")
})

it("Should find matching nodes and skip configured subtrees", () => {
  const program = parseTestAst(`
    const Comp = () => {
      const helper = () => <span>nested</span>
      return <div>{helper()}</div>
    }
  `)

  const allJsx = findNodes(program, (node): node is ESTree.JSXElement => node.type === "JSXElement")
  expect(allJsx).toHaveLength(2)

  const compDeclarator = findNodes(
    program,
    (node): node is ESTree.ArrowFunctionExpression => node.type === "ArrowFunctionExpression",
  )[0]

  const directReturnStatements = findNodes(
    compDeclarator.body,
    (node): node is ESTree.ReturnStatement => node.type === "ReturnStatement",
    { skipSubtree: (node) => isFunctionNode(node) },
  )
  expect(directReturnStatements).toHaveLength(1)
})

it("Should detect presence of matching nodes", () => {
  const program = parseTestAst(`const x = 1; const y = <div />`)
  expect(hasNode(program, (node) => node.type === "JSXElement")).toBe(true)
  expect(hasNode(program, (node) => node.type === "ClassDeclaration")).toBe(false)
})

it("Should unwrap TypeScript assertions and satisfies expressions", () => {
  const program = parseTestAst(`const x = (foo as unknown as string)! satisfies string`)
  const declarator = findNodes(
    program,
    (node): node is ESTree.VariableDeclarator => node.type === "VariableDeclarator",
  )[0]

  const unwrapped = unwrapExpression(declarator.init)
  expect(unwrapped?.type).toBe("Identifier")
  expect((unwrapped as Extract<ESTree.Node, { type: "Identifier" }>).name).toBe("foo")
})

it("Should extract static key names from identifiers, strings, and static template literals", () => {
  const program = parseTestAst(`const obj = { a: 1, 'b-c': 2, [\`d\`]: 3, [dyn]: 4 }`)
  const properties = findNodes(
    program,
    (node): node is ESTree.ObjectProperty => node.type === "Property",
  )

  expect(properties.map((prop) => getStaticKeyName(prop.key))).toStrictEqual([
    "a",
    "b-c",
    "d",
    "dyn",
  ])
})

it("Should resolve member and JSX member expression chains", () => {
  const program = parseTestAst(`
    const a = foo.bar.baz
    const el = <ToastPrimitive.Provider />
  `)

  const member = findNodes(
    program,
    (node): node is ESTree.MemberExpression => node.type === "MemberExpression",
  )[0]
  const jsxMember = findNodes(
    program,
    (node): node is ESTree.JSXMemberExpression => node.type === "JSXMemberExpression",
  )[0]

  expect(getMemberPath(member)).toStrictEqual(["foo", "bar", "baz"])
  expect(getMemberPath(jsxMember)).toStrictEqual(["ToastPrimitive", "Provider"])
})

it("Should collect runtime identifier references without member keys or type annotations", () => {
  const program = parseTestAst(`
    const value: SomeType = foo.bar + baz({ key: qux })
  `)
  const declarator = findNodes(
    program,
    (node): node is ESTree.VariableDeclarator => node.type === "VariableDeclarator",
  )[0]

  const refs = collectReferencedIdentifiers(declarator.init)
  expect(refs.has("foo")).toBe(true)
  expect(refs.has("baz")).toBe(true)
  expect(refs.has("qux")).toBe(true)
  expect(refs.has("bar")).toBe(false)
  expect(refs.has("key")).toBe(false)
  expect(refs.has("SomeType")).toBe(false)
})

it("Should collect bound identifiers from destructuring patterns with defaults", () => {
  const program = parseTestAst(`
    const { a, b: renamed, c = defaultVal, nested: [first, ...rest] } = source
  `)
  const declarator = findNodes(
    program,
    (node): node is ESTree.VariableDeclarator => node.type === "VariableDeclarator",
  )[0]

  expect(collectBoundIdentifiers(declarator.id)).toStrictEqual([
    "a",
    "renamed",
    "c",
    "first",
    "rest",
  ])
})

it("Should distinguish module-level declarations from nodes inside functions", () => {
  const program = parseTestAst(`
    export const top = 1
    const fn = () => {
      const inside = 2
      return inside
    }
  `)

  const declarators = findNodes(
    program,
    (node): node is ESTree.VariableDeclarator => node.type === "VariableDeclarator",
  )

  expect(isTopLevel(declarators[0])).toBe(true)
  expect(getEnclosingFunction(declarators[0])).toBeNull()
  expect(isTopLevel(declarators[2])).toBe(false)
  expect(getEnclosingFunction(declarators[2])?.type).toBe("ArrowFunctionExpression")
})
