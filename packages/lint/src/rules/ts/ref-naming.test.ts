import { createRuleTester } from '../../lib/rule-tester'

import { refNamingRule } from './ref-naming'

const ruleTester = createRuleTester()

ruleTester.run('ref-naming', refNamingRule, {
  valid: [
    'const timeoutRef = useRef<number | null>(null)',
    'const isRunningRef = useRef(false)',
    'const dialogRef = React.useRef<HTMLDialogElement>(null)',
  ],
  invalid: [
    {
      name: 'missing Ref suffix',
      code: 'const timeout = useRef<number | null>(null)',
      errors: [{ messageId: 'requireRefSuffix' }],
    },
    {
      name: 'expanded Reference suffix',
      code: 'const inputReference = useRef<HTMLInputElement>(null)',
      errors: [{ messageId: 'avoidReferenceSuffix' }],
    },
  ],
})
