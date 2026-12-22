import { createRuleTester } from '../../lib/rule-tester'

import { hookSectionOrderRule } from './hook-section-order'

const ruleTester = createRuleTester()

ruleTester.run('hook-section-order', hookSectionOrderRule, {
  valid: [
    `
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
    `
      const CatalogGrid = () => {
        const search = catalogRoute.useSearch()
        const navigate = catalogRoute.useNavigate()
        const queryOptions = buildOptions(search)
        const productsQuery = useSuspenseQuery(queryOptions)
        return <div />
      }
    `,
    `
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
  ],
  invalid: [
    {
      name: 'useState after useQuery',
      code: `
        const ProfilePage = () => {
          const query = useQuery(opts)
          const [open, setOpen] = useState(false)
          return <div />
        }
      `,
      errors: [{ messageId: 'invalidSectionOrder' }],
    },
    {
      name: 'useNavigate after useState',
      code: `
        const ProfilePage = () => {
          const [open, setOpen] = useState(false)
          const navigate = useNavigate()
          return <div />
        }
      `,
      errors: [{ messageId: 'invalidSectionOrder' }],
    },
    {
      name: 'useEffect before handler',
      code: `
        const ProfilePage = () => {
          useEffect(() => {}, [])
          const handleClick = () => {}
          return <button onClick={handleClick} />
        }
      `,
      errors: [{ messageId: 'invalidSectionOrder' }],
    },
    {
      name: 'useForm after unrelated handler',
      code: `
        const LoginForm = () => {
          const handleReset = () => {}
          const form = useForm()
          return <form />
        }
      `,
      errors: [{ messageId: 'invalidSectionOrder' }],
    },
  ],
})
