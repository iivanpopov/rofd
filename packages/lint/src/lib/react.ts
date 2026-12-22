import type { ESTree } from 'vite-plus/lint/plugins'

import type { FunctionNode } from './ast'

import { getMemberPath, hasNode, isFunctionNode, unwrapExpression } from './ast'

export const MODEL_HOOK_GROUPS = [
  'refs',
  'state',
  'queries',
  'mutations',
  'functions',
  'features',
] as const

export type ModelHookGroup = (typeof MODEL_HOOK_GROUPS)[number]

const MODEL_HOOK_GROUP_SET = new Set<string>(MODEL_HOOK_GROUPS)

export type HookSectionKind =
  | 'model'
  | 'i18n'
  | 'router'
  | 'state'
  | 'query'
  | 'form'
  | 'other-hook'
  | 'derived'
  | 'handler'
  | 'effect'
  | 'other'

const I18N_HOOKS = new Set(['useTranslate', 'useTranslation', 'useI18n', 'useIntl'])

const ROUTER_HOOKS = new Set([
  'useNavigate',
  'useParams',
  'useSearch',
  'useLocation',
  'useRouter',
  'useRouteContext',
  'useLoaderData',
  'useMatches',
  'useMatch',
  'useRouterState',
  'useCanGoBack',
])

const STATE_HOOKS = new Set([
  'useState',
  'useReducer',
  'useRef',
  'use',
  'useContext',
  'useId',
  'useTransition',
  'useDeferredValue',
  'useOptimistic',
  'useActionState',
  'useSyncExternalStore',
  'useActive',
  'useStore',
])

const QUERY_HOOKS = new Set([
  'useQuery',
  'useSuspenseQuery',
  'useInfiniteQuery',
  'useSuspenseInfiniteQuery',
  'useQueries',
  'useSuspenseQueries',
  'useMutation',
  'useMutationState',
  'useQueryClient',
  'useIsFetching',
  'useIsMutating',
])

const FORM_HOOKS = new Set([
  'useForm',
  'useFieldArray',
  'useWatch',
  'useController',
  'useFormContext',
])

const EFFECT_HOOKS = new Set(['useEffect', 'useLayoutEffect', 'useInsertionEffect'])

export const isPascalCase = (name: string): boolean => /^[A-Z][a-zA-Z0-9]*$/.test(name)

export const isComponentName = (name: string): boolean => isPascalCase(name)

export const isHookName = (name: string): boolean => name === 'use' || /^use[A-Z0-9]/.test(name)

export const isModelGroupKey = (key: string): key is ModelHookGroup => MODEL_HOOK_GROUP_SET.has(key)

export const isJsxNode = (node: ESTree.Node | null | undefined): boolean =>
  node?.type === 'JSXElement' || node?.type === 'JSXFragment'

export const returnsJsx = (fn: FunctionNode): boolean => {
  if (!fn.body) return false
  if (fn.body.type !== 'BlockStatement') {
    const unwrapped = unwrapExpression(fn.body)
    if (isJsxNode(unwrapped)) return true
    return hasNode(fn.body, (node) => isJsxNode(node), {
      skipSubtree: (node) => isFunctionNode(node),
    })
  }

  return hasNode(
    fn.body,
    (node) => {
      if (node.type !== 'ReturnStatement' || !node.argument) return false
      return hasNode(node.argument, (inner) => isJsxNode(inner), {
        skipSubtree: (inner) => isFunctionNode(inner),
      })
    },
    {
      skipSubtree: (node) => isFunctionNode(node),
    },
  )
}

export const isReactComponentFunction = (fn: FunctionNode, name?: string | null): boolean => {
  if (name && !isComponentName(name)) return false
  return returnsJsx(fn)
}

export const getHookCallName = (node: ESTree.CallExpression): string | null => {
  const path = getMemberPath(node.callee)
  if (!path || path.length === 0) return null
  const last = path[path.length - 1]
  if (isHookName(last)) return last
  return null
}

export const isDirectUseHookCall = (node: ESTree.CallExpression): boolean => {
  const path = getMemberPath(node.callee)
  if (!path || path.length === 0) return false
  const last = path[path.length - 1]
  return last === 'use' || last === 'useActive'
}

export const classifyHookCall = (node: ESTree.CallExpression): HookSectionKind => {
  const hookName = getHookCallName(node)
  if (!hookName) return 'other'

  if (I18N_HOOKS.has(hookName)) return 'i18n'
  if (ROUTER_HOOKS.has(hookName)) return 'router'
  if (STATE_HOOKS.has(hookName)) return 'state'
  if (QUERY_HOOKS.has(hookName)) return 'query'
  if (FORM_HOOKS.has(hookName)) return 'form'
  if (EFFECT_HOOKS.has(hookName)) return 'effect'
  if (hookName === 'useMemo') return 'derived'
  if (hookName === 'useCallback') return 'handler'
  return 'other-hook'
}

export const getJsxTagName = (name: ESTree.JSXElementName): string => {
  if (name.type === 'JSXIdentifier') return name.name
  if (name.type === 'JSXNamespacedName') return `${name.namespace.name}:${name.name.name}`
  return `${getJsxTagName(name.object)}.${name.property.name}`
}
