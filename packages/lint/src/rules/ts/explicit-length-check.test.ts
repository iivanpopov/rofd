import { createRuleTester } from '../../lib/rule-tester'

import { explicitLengthCheckRule } from './explicit-length-check'

const ruleTester = createRuleTester()

ruleTester.run('explicit-length-check', explicitLengthCheckRule, {
  valid: [
    'const hasItems = items.length > 0',
    'const isEmpty = items.length === 0',
    'if (items.length > 0) { run() }',
    'if (items.length === 0) { run() }',
    'const el = <div>{items.length > 0 && <List />}</div>',
    'const count = items.length',
    'const next = items.length + 1',
    'const ok = !!items && items.length > 0',
    'const ok = (items?.length ?? 0) > 0',
  ],
  invalid: [
    {
      name: 'negated length check',
      code: 'if (!items.length) {}',
      output: 'if (items.length === 0) {}',
      errors: [{ messageId: 'useZeroComparison' }],
    },
    {
      name: 'double-bang length check',
      code: 'const hasItems = !!items.length',
      output: 'const hasItems = items.length > 0',
      errors: [{ messageId: 'usePositiveComparison' }],
    },
    {
      name: 'Boolean(items.length)',
      code: 'const hasItems = Boolean(items.length)',
      output: 'const hasItems = items.length > 0',
      errors: [{ messageId: 'usePositiveComparison' }],
    },
    {
      name: 'truthy length in if statement',
      code: 'if (items.length) {}',
      output: 'if (items.length > 0) {}',
      errors: [{ messageId: 'usePositiveComparison' }],
    },
    {
      name: 'truthy length in JSX logical &&',
      code: 'const el = <div>{items.length && <List />}</div>',
      output: 'const el = <div>{items.length > 0 && <List />}</div>',
      errors: [{ messageId: 'usePositiveComparison' }],
    },
    {
      name: 'optional chain length in if condition (no unsafe autofix)',
      code: 'if (items?.length) {}',
      errors: [{ messageId: 'usePositiveComparison' }],
    },
  ],
})
