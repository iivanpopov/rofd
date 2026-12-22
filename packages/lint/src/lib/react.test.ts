import type { ESTree } from 'vite-plus/lint/plugins'

import { expect, it } from 'vite-plus/test'

import { findNodes } from './ast'
import {
  classifyHookCall,
  getHookCallName,
  getJsxTagName,
  isComponentName,
  isHookName,
  isModelGroupKey,
  isReactComponentFunction,
  returnsJsx,
} from './react'
import { parseTestAst } from './rule-tester'

it('identifies component names, hook names, and model hook group keys', () => {
  expect(isComponentName('ProductCard')).toBe(true)
  expect(isComponentName('productCard')).toBe(false)
  expect(isHookName('useAuth')).toBe(true)
  expect(isHookName('use')).toBe(true)
  expect(isHookName('user')).toBe(false)
  expect(isModelGroupKey('queries')).toBe(true)
  expect(isModelGroupKey('handlers')).toBe(false)
})

it('returnsJsx detects direct JSX returns without being fooled by nested JSX factories', () => {
  const program = parseTestAst(`
    const Card = () => <div>hello</div>
    const Conditional = ({ show }: { show: boolean }) => {
      if (!show) return null
      return <section />
    }
    const NotAComponent = () => {
      const renderItem = () => <span />
      return { renderItem }
    }
  `)

  const fns = findNodes(
    program,
    (node): node is ESTree.ArrowFunctionExpression => node.type === 'ArrowFunctionExpression',
  )

  expect(returnsJsx(fns[0])).toBe(true)
  expect(returnsJsx(fns[1])).toBe(true)
  expect(returnsJsx(fns[2])).toBe(false)
  expect(isReactComponentFunction(fns[0], 'Card')).toBe(true)
  expect(isReactComponentFunction(fns[0], 'renderCard')).toBe(false)
})

it('getHookCallName and classifyHookCall classify standalone and member hook calls', () => {
  const program = parseTestAst(`
    const search = route.useSearch()
    const [open, setOpen] = useState(false)
    const query = useSuspenseQuery(opts)
    const form = useForm()
    const memo = useMemo(() => 1, [])
    const cb = useCallback(() => {}, [])
    useEffect(() => {}, [])
    const t = useTranslate()
    const active = overlays.useActive()
    const regular = formatDate(now)
  `)

  const calls = findNodes(
    program,
    (node): node is ESTree.CallExpression => node.type === 'CallExpression',
  )

  const summary = calls.map((call) => ({
    name: getHookCallName(call),
    category: classifyHookCall(call),
  }))

  expect(summary).toEqual([
    { name: 'useSearch', category: 'router' },
    { name: 'useState', category: 'state' },
    { name: 'useSuspenseQuery', category: 'query' },
    { name: 'useForm', category: 'form' },
    { name: 'useMemo', category: 'derived' },
    { name: 'useCallback', category: 'handler' },
    { name: 'useEffect', category: 'effect' },
    { name: 'useTranslate', category: 'i18n' },
    { name: 'useActive', category: 'state' },
    { name: null, category: 'other' },
  ])
})

it('getJsxTagName formats simple and member JSX tags', () => {
  const program = parseTestAst(`const el = <ProductCard.Root><Button /></ProductCard.Root>`)
  const openings = findNodes(
    program,
    (node): node is ESTree.JSXOpeningElement => node.type === 'JSXOpeningElement',
  )

  expect(openings.map((opening) => getJsxTagName(opening.name))).toEqual([
    'ProductCard.Root',
    'Button',
  ])
})
