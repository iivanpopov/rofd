import { createRuleTester } from "../../lib/rule-tester"
import { noHookDestructuringRule } from "./no-hook-destructuring"

createRuleTester().run("no-hook-destructuring", noHookDestructuringRule, {
  valid: [
    {
      name: "Should allow assigning useQuery result to a variable",
      code: "const query = useQuery(productByIdQueryOptions({ path: { id: 1 } }))",
    },
    {
      name: "Should allow tuple destructuring for useState",
      code: "const [open, setOpen] = useState(false)",
    },
    {
      name: "Should allow destructuring model hook groups",
      code: "const { refs, state, queries, mutations, functions, features } = useCatalogPage()",
    },
    {
      name: "Should allow assigning useForm result to a variable",
      code: "const form = useForm()",
    },
    {
      name: "Should allow assigning Route.useParams() result to a variable",
      code: "const params = Route.useParams()",
    },
    {
      name: "Should allow destructuring non-hook calls",
      code: "const { a, b } = getPlainObject()",
    },
  ],
  invalid: [
    {
      name: "Should reject destructuring useQuery result",
      code: "const { data, isPending } = useQuery(opts)",
      errors: [{ messageId: "noHookDestructuring" }],
    },
    {
      name: "Should reject destructuring useForm result",
      code: "const { register, handleSubmit } = useForm()",
      errors: [{ messageId: "noHookDestructuring" }],
    },
    {
      name: "Should reject destructuring Route.useParams()",
      code: "const { productId } = Route.useParams()",
      errors: [{ messageId: "noHookDestructuring" }],
    },
    {
      name: "Should reject destructuring non-model keys from custom hook",
      code: "const { user, logout } = useCurrentUser()",
      errors: [{ messageId: "noHookDestructuring" }],
    },
  ],
})
