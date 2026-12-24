import { defineRule } from "vite-plus/lint/plugins"

import { createImportSourceVisitor } from "../../lib/imports"
import {
  getInternalOwners,
  isPathInsidePrefix,
  parseRofdPath,
  resolveImportPath,
} from "../../lib/paths"

export const internalVisibilityRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Restrict _/ imports to the owner subtree and allow files directly under src/ to access the root route’s _/.",
    },
    messages: {
      forbiddenInternalImport:
        "Cannot import internal path '{{source}}' owned by '{{owner}}' from '{{importer}}'.",
    },
  },
  createOnce(context) {
    return createImportSourceVisitor(({ source, node }) => {
      const importer = parseRofdPath(context.filename)
      if (!importer) return
      if (importer.layer === "gen" || importer.layer === "test") return

      const resolved = resolveImportPath(context.filename, source)
      if (!resolved.parsed) return

      const owners = getInternalOwners(resolved.parsed)
      if (owners.length === 0) return

      for (const owner of owners) {
        if (
          importer.isSrcRootFile &&
          owner === "src/routes" &&
          importer.projectRoot === resolved.parsed.projectRoot
        ) {
          continue
        }
        if (
          importer.projectRoot !== resolved.parsed.projectRoot ||
          !isPathInsidePrefix(importer.relativePath, owner)
        ) {
          context.report({
            node,
            messageId: "forbiddenInternalImport",
            data: {
              source,
              owner,
              importer: importer.relativePath,
            },
          })
          return
        }
      }
    })
  },
})
