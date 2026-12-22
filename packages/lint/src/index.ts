import { definePlugin } from "vite-plus/lint/plugins"

import { constantPlacementRule } from "./rules/architecture/constant-placement"
import { filenameCaseRule } from "./rules/architecture/filename-case"
import { importPathsRule } from "./rules/architecture/import-paths"
import { internalVisibilityRule } from "./rules/architecture/internal-visibility"
import { layerBoundariesRule } from "./rules/architecture/layer-boundaries"
import { moduleBoundariesRule } from "./rules/architecture/module-boundaries"
import { noBarrelFilesRule } from "./rules/architecture/no-barrel-files"
import { noSelfImportRule } from "./rules/architecture/no-self-import"
import { noUnknownLayerRule } from "./rules/architecture/no-unknown-layer"
import { routeIsolationRule } from "./rules/architecture/route-isolation"
import { sliceContentRule } from "./rules/architecture/slice-content"
import { sliceStructureRule } from "./rules/architecture/slice-structure"
import { componentPropsTypeRule } from "./rules/react/component-props-type"
import { hookSectionOrderRule } from "./rules/react/hook-section-order"
import { modelHookStructureRule } from "./rules/react/model-hook-structure"
import { noContextProviderRule } from "./rules/react/no-context-provider"
import { noHookDestructuringRule } from "./rules/react/no-hook-destructuring"
import { noJsxTernaryRule } from "./rules/react/no-jsx-ternary"
import { noReactDefaultImportRule } from "./rules/react/no-react-default-import"
import { oneComponentPerFileRule } from "./rules/react/one-component-per-file"
import { constEnumStyleRule } from "./rules/ts/const-enum-style"
import { constantNamingRule } from "./rules/ts/constant-naming"
import { explicitLengthCheckRule } from "./rules/ts/explicit-length-check"
import { handlerNamingRule } from "./rules/ts/handler-naming"
import { namingAbbreviationsRule } from "./rules/ts/naming-abbreviations"
import { noDefaultExportRule } from "./rules/ts/no-default-export"
import { noInlineTypeExportRule } from "./rules/ts/no-inline-type-export"
import { noTsEnumRule } from "./rules/ts/no-ts-enum"
import { onlyWhyCommentsRule } from "./rules/ts/only-why-comments"
import { refNamingRule } from "./rules/ts/ref-naming"
import { schemaNamingRule } from "./rules/ts/schema-naming"

export { architectureRules, presets, reactRules, recommendedRules, tsRules } from "./presets"
export type { RulePreset } from "./presets"

export const rules = {
  "layer-boundaries": layerBoundariesRule,
  "internal-visibility": internalVisibilityRule,
  "module-boundaries": moduleBoundariesRule,
  "route-isolation": routeIsolationRule,
  "import-paths": importPathsRule,
  "constant-placement": constantPlacementRule,
  "slice-structure": sliceStructureRule,
  "slice-content": sliceContentRule,
  "no-barrel-files": noBarrelFilesRule,
  "no-self-import": noSelfImportRule,
  "no-unknown-layer": noUnknownLayerRule,
  "filename-case": filenameCaseRule,

  "no-default-export": noDefaultExportRule,
  "no-inline-type-export": noInlineTypeExportRule,
  "explicit-length-check": explicitLengthCheckRule,
  "no-ts-enum": noTsEnumRule,
  "constant-naming": constantNamingRule,
  "const-enum-style": constEnumStyleRule,
  "handler-naming": handlerNamingRule,
  "naming-abbreviations": namingAbbreviationsRule,
  "schema-naming": schemaNamingRule,
  "ref-naming": refNamingRule,
  "only-why-comments": onlyWhyCommentsRule,

  "no-context-provider": noContextProviderRule,
  "no-react-default-import": noReactDefaultImportRule,
  "component-props-type": componentPropsTypeRule,
  "one-component-per-file": oneComponentPerFileRule,
  "no-jsx-ternary": noJsxTernaryRule,
  "no-hook-destructuring": noHookDestructuringRule,
  "model-hook-structure": modelHookStructureRule,
  "hook-section-order": hookSectionOrderRule,
} as const

export const plugin = definePlugin({
  meta: {
    name: "rofd",
  },
  rules,
})

export default plugin
