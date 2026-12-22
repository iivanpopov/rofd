import type { Config, Plugin } from 'stylelint'

import {
  canonicalClassNamesPlugin,
  canonicalClassNamesRuleName,
} from './rules/canonical-class-names'
import { dataAttributeStylePlugin, dataAttributeStyleRuleName } from './rules/data-attribute-style'
import { noGlobalSelectorPlugin, noGlobalSelectorRuleName } from './rules/no-global-selector'
import { noModifierClassesPlugin, noModifierClassesRuleName } from './rules/no-modifier-classes'
import { noRawColorPlugin, noRawColorRuleName } from './rules/no-raw-color'
import { requireRootClassPlugin, requireRootClassRuleName } from './rules/require-root-class'

export const plugins: Plugin[] = [
  dataAttributeStylePlugin,
  noModifierClassesPlugin,
  canonicalClassNamesPlugin,
  noGlobalSelectorPlugin,
  requireRootClassPlugin,
  noRawColorPlugin,
]

export const rules: NonNullable<Config['rules']> = {
  [dataAttributeStyleRuleName]: true,
  [noModifierClassesRuleName]: true,
  [canonicalClassNamesRuleName]: true,
  [noGlobalSelectorRuleName]: true,
  [requireRootClassRuleName]: true,
  [noRawColorRuleName]: true,

  'max-nesting-depth': [3, { ignore: ['blockless-at-rules'] }],
  'selector-max-id': 0,
  'no-empty-source': true,
  'block-no-empty': true,
  'import-notation': null,
  'custom-property-empty-line-before': null,
  'value-keyword-case': [
    'lower',
    {
      camelCaseSvgKeywords: true,
      ignoreProperties: ['/^--font/', 'font-family'],
    },
  ],
}

export {
  canonicalClassNamesPlugin,
  canonicalClassNamesRuleName,
} from './rules/canonical-class-names'
export { dataAttributeStylePlugin, dataAttributeStyleRuleName } from './rules/data-attribute-style'
export { noGlobalSelectorPlugin, noGlobalSelectorRuleName } from './rules/no-global-selector'
export { noModifierClassesPlugin, noModifierClassesRuleName } from './rules/no-modifier-classes'
export { noRawColorPlugin, noRawColorRuleName } from './rules/no-raw-color'
export { requireRootClassPlugin, requireRootClassRuleName } from './rules/require-root-class'

export default plugins
