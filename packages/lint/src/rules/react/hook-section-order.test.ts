import { createRuleTester } from "../../lib/rule-tester"
import { hookSectionOrderRule } from "./hook-section-order"

createRuleTester().run("hook-section-order", hookSectionOrderRule, {
  valid: [
    {
      name: "Should allow model, i18n, router, state, query, form, derived, handler, and effect order",
      code: `
        const ProfilePage = () => {
          const { state, functions } = useProfilePage()
          const t = useTranslate()
          const navigate = useNavigate()
          const [tab, setTab] = useState('overview')
          const query = useQuery(opts)
          const form = useForm()
          const hasTitle = title.length > 0
          const handleSave = () => {}
          useEffect(() => {}, [])
          return <div />
        }
      `,
    },
    {
      name: "Should allow route member hooks before derived query options and suspense query",
      code: `
        const CatalogGrid = () => {
          const search = catalogRoute.useSearch()
          const navigate = catalogRoute.useNavigate()
          const queryOptions = buildOptions(search)
          const productsQuery = useSuspenseQuery(queryOptions)
          return <div />
        }
      `,
    },
    {
      name: "Should allow form setup referencing earlier query and derived flag before handlers",
      code: `
        const ProductForm = ({ product }: ProductFormProps) => {
          const queryClient = useQueryClient()
          const createMutation = useMutation({ mutationFn: postProduct })
          const isEditing = !!product
          const form = useForm({ defaultValues: isEditing ? product : empty })
          const handleReset = () => form.reset()
          const handleSubmit = form.handleSubmit(async () => {})
          return <form onSubmit={handleSubmit} onReset={handleReset} />
        }
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject an unrelated derived value between query options and the query",
      code: "function useList() { const opts = prepare(); const label = title; const result = useQuery(opts) }",
      errors: [{ messageId: "invalidSectionOrder" }],
    },
    {
      name: "Should ignore shadowed callback parameters when resolving query dependencies",
      code: "function useList() { const item = current; const result = useQuery({select: item => item.id}) }",
      errors: [{ messageId: "invalidSectionOrder" }],
    },
    {
      name: "Should reject useState after useQuery",
      code: `
        const ProfilePage = () => {
          const query = useQuery(opts)
          const [open, setOpen] = useState(false)
          return <div />
        }
      `,
      errors: [{ messageId: "invalidSectionOrder" }],
    },
    {
      name: "Should reject useNavigate after useState",
      code: `
        const ProfilePage = () => {
          const [open, setOpen] = useState(false)
          const navigate = useNavigate()
          return <div />
        }
      `,
      errors: [{ messageId: "invalidSectionOrder" }],
    },
    {
      name: "Should reject useEffect before handler",
      code: `
        const ProfilePage = () => {
          useEffect(() => {}, [])
          const handleClick = () => {}
          return <button onClick={handleClick} />
        }
      `,
      errors: [{ messageId: "invalidSectionOrder" }],
    },
    {
      name: "Should reject useForm after unrelated handler",
      code: `
        const LoginForm = () => {
          const handleReset = () => {}
          const form = useForm()
          return <form />
        }
      `,
      errors: [{ messageId: "invalidSectionOrder" }],
    },
  ],
})
