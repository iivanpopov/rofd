import type { ESTree } from 'vite-plus/lint/plugins'

import { expect, it } from 'vite-plus/test'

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
} from './ast'
import { parseTestAst } from './rule-tester'

it('walkAst visits nodes in depth-first order and respects false return to prune subtrees', () => {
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
      if (node.type === 'ArrowFunctionExpression') return false
    },
  })

  expect(visitedTypes).toContain('ArrowFunctionExpression')
  expect(visitedTypes).not.toContain('ReturnStatement')
})

it('findNodes finds matching nodes and skips subtrees when configured', () => {
  const program = parseTestAst(`
    const Comp = () => {
      const helper = () => <span>nested</span>
      return <div>{helper()}</div>
    }
  `)

  const allJsx = findNodes(program, (node): node is ESTree.JSXElement => node.type === 'JSXElement')
  expect(allJsx.length).toBe(2)

  const compDeclarator = findNodes(
    program,
    (node): node is ESTree.ArrowFunctionExpression => node.type === 'ArrowFunctionExpression',
  )[0]

  const directReturnStatements = findNodes(
    compDeclarator.body,
    (node): node is ESTree.ReturnStatement => node.type === 'ReturnStatement',
    { skipSubtree: (node) => isFunctionNode(node) },
  )
  expect(directReturnStatements.length).toBe(1)
})

it('hasNode short-circuits once a matching node is found', () => {
  const program = parseTestAst(`const x = 1; const y = <div />`)
  expect(hasNode(program, (node) => node.type === 'JSXElement')).toBe(true)
  expect(hasNode(program, (node) => node.type === 'ClassDeclaration')).toBe(false)
})

it('unwrapExpression strips TypeScript assertions and chain expressions', () => {
  const program = parseTestAst(`const x = (foo as unknown as string)! satisfies string`)
  const declarator = findNodes(
    program,
    (node): node is ESTree.VariableDeclarator => node.type === 'VariableDeclarator',
  )[0]

  const unwrapped = unwrapExpression(declarator.init)
  expect(unwrapped?.type).toBe('Identifier')
  expect((unwrapped as Extract<ESTree.Node, { type: 'Identifier' }>).name).toBe('foo')
})

it('getStaticKeyName extracts identifier, string literal, and static template literal names', () => {
  const program = parseTestAst(`const obj = { a: 1, 'b-c': 2, [\`d\`]: 3, [dyn]: 4 }`)
  const properties = findNodes(
    program,
    (node): node is ESTree.ObjectProperty => node.type === 'Property',
  )

  expect(properties.map((prop) => getStaticKeyName(prop.key))).toEqual(['a', 'b-c', 'd', 'dyn'])
})

it('getMemberPath resolves member and JSX member chains', () => {
  const program = parseTestAst(`
    const a = foo.bar.baz
    const el = <ToastPrimitive.Provider />
  `)

  const member = findNodes(
    program,
    (node): node is ESTree.MemberExpression => node.type === 'MemberExpression',
  )[0]
  const jsxMember = findNodes(
    program,
    (node): node is ESTree.JSXMemberExpression => node.type === 'JSXMemberExpression',
  )[0]

  expect(getMemberPath(member)).toEqual(['foo', 'bar', 'baz'])
  expect(getMemberPath(jsxMember)).toEqual(['ToastPrimitive', 'Provider'])
})

it('collectReferencedIdentifiers collects runtime references and ignores member keys and type annotations', () => {
  const program = parseTestAst(`
    const value: SomeType = foo.bar + baz({ key: qux })
  `)
  const declarator = findNodes(
    program,
    (node): node is ESTree.VariableDeclarator => node.type === 'VariableDeclarator',
  )[0]

  const refs = collectReferencedIdentifiers(declarator.init)
  expect(refs.has('foo')).toBe(true)
  expect(refs.has('baz')).toBe(true)
  expect(refs.has('qux')).toBe(true)
  expect(refs.has('bar')).toBe(false)
  expect(refs.has('key')).toBe(false)
  expect(refs.has('SomeType')).toBe(false)
})

it('collectBoundIdentifiers extracts bindings from destructuring patterns with defaults', () => {
  const program = parseTestAst(`
    const { a, b: renamed, c = defaultVal, nested: [first, ...rest] } = source
  `)
  const declarator = findNodes(
    program,
    (node): node is ESTree.VariableDeclarator => node.type === 'VariableDeclarator',
  )[0]

  expect(collectBoundIdentifiers(declarator.id)).toEqual(['a', 'renamed', 'c', 'first', 'rest'])
})

it('isTopLevel and getEnclosingFunction distinguish module-level and nested nodes', () => {
  const program = parseTestAst(`
    export const top = 1
    const fn = () => {
      const inside = 2
      return inside
    }
  `)

  const declarators = findNodes(
    program,
    (node): node is ESTree.VariableDeclarator => node.type === 'VariableDeclarator',
  )

  expect(isTopLevel(declarators[0])).toBe(true)
  expect(getEnclosingFunction(declarators[0])).toBeNull()
  expect(isTopLevel(declarators[2])).toBe(false)
  expect(getEnclosingFunction(declarators[2])?.type).toBe('ArrowFunctionExpression')
})
