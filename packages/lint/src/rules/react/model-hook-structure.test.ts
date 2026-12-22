import { createRuleTester } from '../../lib/rule-tester'

import { modelHookStructureRule } from './model-hook-structure'

const ruleTester = createRuleTester()

ruleTester.run('model-hook-structure', modelHookStructureRule, {
  valid: [
    `
      export const useProfilePage = () => {
        return {
          refs: { listRef },
          state: { isOpen },
          queries: { profileQuery },
          mutations: { updateMutation },
          functions: { handleSave },
          features: { form },
        }
      }
    `,
    `
      const LoginPage = () => {
        const { state, functions, features } = useLoginForm()
        return <div />
      }
    `,
    `
      export const useCurrentUser = () => {
        const query = useQuery(opts)
        return { user: query.data, isLoading: query.isLoading }
      }
    `,
  ],
  invalid: [
    {
      name: 'out-of-order groups in model hook return',
      code: `
        export const useLoginForm = () => {
          return {
            state: { submitError },
            features: { form },
            functions: { handleSubmit },
          }
        }
      `,
      errors: [{ messageId: 'invalidGroupOrder' }],
    },
    {
      name: 'unknown top-level key in model hook return',
      code: `
        export const useProfilePage = () => {
          return {
            state: { isOpen },
            handlers: { handleClose },
            queries: { profileQuery },
          }
        }
      `,
      errors: [{ messageId: 'unknownModelGroup' }],
    },
    {
      name: 'out-of-order groups in model hook destructuring',
      code: `
        const LoginPage = () => {
          const { state, features, functions } = useLoginForm()
          return <div />
        }
      `,
      errors: [{ messageId: 'invalidGroupOrder' }],
    },
  ],
})
