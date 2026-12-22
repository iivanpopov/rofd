import fs from "node:fs"
import path from "node:path"

import { defineRule } from "vite-plus/lint/plugins"

import { isIndexFileName, parseRofdPath } from "../../lib/paths"

interface NoBarrelFilesOptions {
  transitModules?: string[]
}

const SLICE_NAMES = new Set(["components", "hooks", "lib", "constants", "types"])

const isTransitFamilyRoot = (
  projectRoot: string,
  moduleName: string,
  configured: ReadonlySet<string>,
): boolean => {
  if (configured.has(moduleName)) return true
  if (!projectRoot || projectRoot === "/") return false
  try {
    return fs.existsSync(path.join(projectRoot, "src", "modules", moduleName, "_"))
  } catch {
    return false
  }
}

export const noBarrelFilesRule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow layer-level, slice-level, internal (_), and transit-family root barrel index files.",
    },
    schema: [
      {
        type: "object",
        properties: {
          transitModules: {
            type: "array",
            items: { type: "string" },
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      forbiddenLayerBarrel: "Layer-level barrel '{{path}}' is forbidden.",
      forbiddenInternalBarrel: "Internal folder barrel '{{path}}' is forbidden.",
      forbiddenSliceBarrel:
        "Slice-level barrel '{{path}}' is forbidden. Import concrete modules directly.",
      forbiddenTransitBarrel:
        "Transit family '{{module}}' has an internal '_/' folder and must not expose a root barrel '{{path}}'.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const parsed = parseRofdPath(context.filename)
        if (!parsed || !parsed.layer) return
        if (parsed.layer === "gen" || parsed.layer === "test" || parsed.layer === "assets") return

        const segments = parsed.segments
        if (segments.length === 0) return

        const fileName = segments[segments.length - 1]
        if (!isIndexFileName(fileName)) return

        if (segments.length === 1) {
          if (parsed.layer === "app" && /\.[jt]sx$/.test(fileName)) return
          context.report({
            node,
            messageId: "forbiddenLayerBarrel",
            data: { path: parsed.relativePath },
          })
          return
        }

        const parentDir = segments[segments.length - 2]

        if (parentDir === "_") {
          context.report({
            node,
            messageId: "forbiddenInternalBarrel",
            data: { path: parsed.relativePath },
          })
          return
        }

        if (parsed.layer === "modules" && segments.length === 2) {
          const rawOptions = (context.options[0] ?? {}) as NoBarrelFilesOptions
          const transitSet = new Set(rawOptions.transitModules ?? [])
          if (isTransitFamilyRoot(parsed.projectRoot, parentDir, transitSet)) {
            context.report({
              node,
              messageId: "forbiddenTransitBarrel",
              data: { module: parentDir, path: parsed.relativePath },
            })
            return
          }
        }

        if (parsed.layer !== "api" && SLICE_NAMES.has(parentDir)) {
          if (parsed.layer === "app" && !segments.includes("_")) return

          context.report({
            node,
            messageId: "forbiddenSliceBarrel",
            data: { path: parsed.relativePath },
          })
        }
      },
    }
  },
})
