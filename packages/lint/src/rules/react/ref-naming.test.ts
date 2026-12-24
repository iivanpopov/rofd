import { createRuleTester } from "../../lib/rule-tester"
import { refNamingRule } from "./ref-naming"

createRuleTester().run("ref-naming", refNamingRule, {
  valid: [
    {
      name: "Should allow nullable timeout ref with Ref suffix",
      code: "const timeoutRef = useRef<number | null>(null)",
    },
    {
      name: "Should allow boolean ref with Ref suffix",
      code: "const isRunningRef = useRef(false)",
    },
    {
      name: "Should allow React.useRef with Ref suffix",
      code: "const dialogRef = React.useRef<HTMLDialogElement>(null)",
    },
  ],
  invalid: [
    {
      name: "Should reject useRef variable missing Ref suffix",
      code: "const timeout = useRef<number | null>(null)",
      errors: [{ messageId: "requireRefSuffix" }],
    },
    {
      name: "Should reject useRef variable with expanded Reference suffix",
      code: "const inputReference = useRef<HTMLInputElement>(null)",
      errors: [{ messageId: "avoidReferenceSuffix" }],
    },
  ],
})
