import { createRuleTester } from '../../lib/rule-tester'

import { noReactDefaultImportRule } from './no-react-default-import'

const ruleTester = createRuleTester()

ruleTester.run('no-react-default-import', noReactDefaultImportRule, {
  valid: [
    "import { useState, useRef } from 'react'",
    "import type { ComponentProps, ReactNode } from 'react'",
  ],
  invalid: [
    {
      name: 'default React import',
      code: "import React from 'react'",
      errors: [{ messageId: 'noDefaultReactImport' }],
    },
    {
      name: 'namespace React import',
      code: "import * as React from 'react'",
      errors: [{ messageId: 'noNamespaceReactImport' }],
    },
    {
      name: 'mixed default and named React import',
      code: "import React, { useState } from 'react'",
      errors: [{ messageId: 'noDefaultReactImport' }],
    },
  ],
})
