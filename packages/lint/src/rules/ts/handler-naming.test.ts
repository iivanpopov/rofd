import { createRuleTester } from '../../lib/rule-tester'

import { handlerNamingRule } from './handler-naming'

const ruleTester = createRuleTester()

ruleTester.run('handler-naming', handlerNamingRule, {
  valid: [
    `
      interface ModalProps {
        onClose: () => void
        onSubmit?: (value: string) => void
      }
      interface InitApiOptions {
        onUnauthorized?: () => void
      }
      const Modal = ({ onClose }: ModalProps) => {
        const handleClick = () => onClose()
        return <button onClick={handleClick} />
      }
    `,
    `
      const useLoginForm = () => {
        const handleSubmit = () => {}
        return {
          functions: { handleSubmit },
        }
      }
    `,
  ],
  invalid: [
    {
      name: 'handleX in component Props interface',
      code: `
        interface ModalProps {
          handleClose: () => void
        }
      `,
      errors: [{ messageId: 'useOnForContract' }],
    },
    {
      name: 'handleX in Options type',
      code: `
        type UseAuthOptions = {
          handleLogout?: () => void
        }
      `,
      errors: [{ messageId: 'useOnForContract' }],
    },
    {
      name: 'local onX handler inside component',
      code: `
        const Modal = () => {
          const onClick = () => {}
          return <button onClick={onClick} />
        }
      `,
      errors: [{ messageId: 'useHandleForFunction' }],
    },
    {
      name: 'onX inside model hook functions group',
      code: `
        const useProfilePage = () => {
          const onSave = () => {}
          return {
            functions: { onSave },
          }
        }
      `,
      errors: [{ messageId: 'useHandleForFunction' }, { messageId: 'useHandleForFunction' }],
    },
  ],
})
