import { createRuleTester } from "../../lib/rule-tester"
import { namingAbbreviationsRule } from "./naming-abbreviations"

createRuleTester().run("naming-abbreviations", namingAbbreviationsRule, {
  valid: [
    {
      name: "Should allow camelCase and PascalCase abbreviations",
      code: `
        const userId = 1
        const httpClient = {}
        interface ApiUrlConfig { url: string }
        type SvgIconProps = {}
      `,
    },
    {
      name: "Should allow preserved brand casings",
      code: `
        const googleOAuth = {}
        const GraphQLClient = {}
        const WebSocketTransport = {}
      `,
    },
    {
      name: "Should allow SCREAMING_SNAKE_CASE constants and single uppercase letters",
      code: `
        const API_URL = "https://example.com"
        const XIcon = () => null
      `,
    },
  ],
  invalid: [
    {
      name: "Should reject trailing uppercase ID",
      code: "const userID = 1",
      errors: [{ messageId: "invalidAbbreviation" }],
    },
    {
      name: "Should reject leading uppercase HTTP",
      code: "const HTTPClient = {}",
      errors: [{ messageId: "invalidAbbreviation" }],
    },
    {
      name: "Should reject uppercase API in interface name",
      code: "interface APIError { status: number }",
      errors: [{ messageId: "invalidAbbreviation" }],
    },
    {
      name: "Should reject uppercase URL in function name",
      code: "const parseURL = (raw: string) => raw",
      errors: [{ messageId: "invalidAbbreviation" }],
    },
    {
      name: "Should reject uppercase UI prefix",
      code: "const UIButton = () => null",
      errors: [{ messageId: "invalidAbbreviation" }],
    },
  ],
})
