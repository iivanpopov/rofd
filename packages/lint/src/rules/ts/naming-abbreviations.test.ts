import { expect, it } from 'vite-plus/test'

import { createRuleTester } from '../../lib/rule-tester'

import { hasUppercaseAbbreviation, namingAbbreviationsRule } from './naming-abbreviations'

const ruleTester = createRuleTester()

it('hasUppercaseAbbreviation allows brands and screaming snake case, flags uppercase acronyms', () => {
  expect(hasUppercaseAbbreviation('userId')).toBe(false)
  expect(hasUppercaseAbbreviation('ApiUrlConfig')).toBe(false)
  expect(hasUppercaseAbbreviation('googleOAuth')).toBe(false)
  expect(hasUppercaseAbbreviation('GraphQLClient')).toBe(false)
  expect(hasUppercaseAbbreviation('WebSocketLink')).toBe(false)
  expect(hasUppercaseAbbreviation('MAX_RETRY_COUNT')).toBe(false)
  expect(hasUppercaseAbbreviation('XIcon')).toBe(false)

  expect(hasUppercaseAbbreviation('userID')).toBe(true)
  expect(hasUppercaseAbbreviation('parseURL')).toBe(true)
  expect(hasUppercaseAbbreviation('HTTPClient')).toBe(true)
  expect(hasUppercaseAbbreviation('SVGIcon')).toBe(true)
  expect(hasUppercaseAbbreviation('UIButton')).toBe(true)
})

ruleTester.run('naming-abbreviations', namingAbbreviationsRule, {
  valid: [
    'const userId = 1',
    'const httpClient = {}',
    'interface ApiUrlConfig { url: string }',
    'type SvgIconProps = {}',
    'const googleOAuth = {}',
    'const GraphQLClient = {}',
    'const WebSocketTransport = {}',
    'const API_URL = "https://example.com"',
    'const XIcon = () => null',
  ],
  invalid: [
    {
      name: 'trailing uppercase ID',
      code: 'const userID = 1',
      errors: [{ messageId: 'invalidAbbreviation' }],
    },
    {
      name: 'leading uppercase HTTP',
      code: 'const HTTPClient = {}',
      errors: [{ messageId: 'invalidAbbreviation' }],
    },
    {
      name: 'uppercase API in interface name',
      code: 'interface APIError { status: number }',
      errors: [{ messageId: 'invalidAbbreviation' }],
    },
    {
      name: 'uppercase URL in function name',
      code: 'const parseURL = (raw: string) => raw',
      errors: [{ messageId: 'invalidAbbreviation' }],
    },
    {
      name: 'uppercase UI prefix',
      code: 'const UIButton = () => null',
      errors: [{ messageId: 'invalidAbbreviation' }],
    },
  ],
})
