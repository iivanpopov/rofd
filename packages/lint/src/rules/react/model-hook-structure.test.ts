import { createRuleTester } from "../../lib/rule-tester"
import { modelHookStructureRule } from "./model-hook-structure"

createRuleTester().run("model-hook-structure", modelHookStructureRule, {
  valid: [
    {
      name: "Should allow canonical group order in model hook return",
      code: `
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
    },
    {
      name: "Should allow canonical group order when destructuring model hook result",
      code: `
        const LoginPage = () => {
          const { state, functions, features } = useLoginForm()
          return <div />
        }
      `,
    },
    {
      name: "Should ignore non-model hooks returning flat properties",
      code: `
        export const useCurrentUser = () => {
          const query = useQuery(opts)
          return { user: query.data, isLoading: query.isLoading }
        }
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject out-of-order groups in model hook return",
      code: `
        export const useLoginForm = () => {
          return {
            state: { submitError },
            features: { form },
            functions: { handleSubmit },
          }
        }
      `,
      errors: [{ messageId: "invalidGroupOrder" }],
    },
    {
      name: "Should reject unknown top-level key in model hook return",
      code: `
        export const useProfilePage = () => {
          return {
            state: { isOpen },
            handlers: { handleClose },
            queries: { profileQuery },
          }
        }
      `,
      errors: [{ messageId: "unknownModelGroup" }],
    },
    {
      name: "Should reject out-of-order groups in model hook destructuring",
      code: `
        const LoginPage = () => {
          const { state, features, functions } = useLoginForm()
          return <div />
        }
      `,
      errors: [{ messageId: "invalidGroupOrder" }],
    },
  ],
})
