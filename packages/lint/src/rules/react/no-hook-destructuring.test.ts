import { createRuleTester } from '../../lib/rule-tester'

import { noHookDestructuringRule } from './no-hook-destructuring'

const ruleTester = createRuleTester()

ruleTester.run('no-hook-destructuring', noHookDestructuringRule, {
  valid: [
    'const query = useQuery(productByIdQueryOptions({ path: { id: 1 } }))',
    'const [open, setOpen] = useState(false)',
    'const { state, queries, functions } = useProfilePage()',
    'const { refs, state, queries, mutations, functions, features } = useCatalogPage()',
    'const form = useForm()',
    'const params = Route.useParams()',
    'const { a, b } = getPlainObject()',
  ],
  invalid: [
    {
      name: 'destructuring useQuery result',
      code: 'const { data, isPending } = useQuery(opts)',
      errors: [{ messageId: 'noHookDestructuring' }],
    },
    {
      name: 'destructuring useForm result',
      code: 'const { register, handleSubmit } = useForm()',
      errors: [{ messageId: 'noHookDestructuring' }],
    },
    {
      name: 'destructuring Route.useParams()',
      code: 'const { productId } = Route.useParams()',
      errors: [{ messageId: 'noHookDestructuring' }],
    },
    {
      name: 'destructuring non-model keys from custom hook',
      code: 'const { user, logout } = useCurrentUser()',
      errors: [{ messageId: 'noHookDestructuring' }],
    },
  ],
})
