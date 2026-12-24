import { defineRule } from "vite-plus/lint/plugins"

import { parseRofdPath, stripFileExtensions } from "../../lib/paths"
import { isKitRouteSegment, kitSourceBasename } from "../../lib/sveltekit"
import { isTanStackRouteSegment } from "../../lib/tanstack-router"

const KEBAB_CASE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DYNAMIC_PARAM_REGEX = /^\$[a-z][a-zA-Z0-9]*$/

const CONVENTIONAL_FILES = new Set(["README", "AGENTS", "CLAUDE", "LICENSE", "Dockerfile"])

const isValidSegment = (
  segment: string,
  options: {
    router: unknown
    layer: string | null
    isInsideInternal: boolean
    isFileName: boolean
  },
): boolean => {
  if (segment === "_") return true

  const candidate = options.isFileName ? stripFileExtensions(segment) : segment

  if (options.isFileName && CONVENTIONAL_FILES.has(candidate)) return true
  if (KEBAB_CASE_REGEX.test(candidate)) return true

  if (options.layer === "routes" && !options.isInsideInternal) {
    if (!options.isFileName && /^\([a-z0-9]+(?:-[a-z0-9]+)*\)$/.test(segment)) return true
    if (options.router === "tanstack" && isTanStackRouteSegment(candidate)) return true
    if (options.router === "sveltekit" && isKitRouteSegment(segment, options.isFileName)) {
      return true
    }
  }

  if (options.isFileName && options.router === "sveltekit" && kitSourceBasename(segment)) {
    return true
  }

  if (options.layer === "api" && !options.isInsideInternal) {
    if (DYNAMIC_PARAM_REGEX.test(candidate)) return true
  }

  return false
}

export const filenameCaseRule = defineRule({
  meta: {
    schema: [{ enum: ["tanstack", "sveltekit"] }],
    type: "problem",
    docs: {
      description:
        "Enforce strict kebab-case for all directory and file basenames under src/, with ROFD router/API segment exceptions.",
    },
    messages: {
      invalidSegmentCase:
        "Segment '{{segment}}' in '{{path}}' must be kebab-case (lowercase letters, digits, hyphens).",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const parsed = parseRofdPath(context.filename)
        if (!parsed) return
        if (parsed.layer === "gen" || parsed.layer === "test") return

        const segments =
          parsed.layer === "modules" ? parsed.relativePath.split("/").slice(2) : parsed.segments
        const layer = parsed.layer === "modules" ? "routes" : parsed.layer
        let isInsideInternal = false
        for (let i = 0; i < segments.length; i += 1) {
          const segment = segments[i]
          const isFileName = i === segments.length - 1

          if (
            !isValidSegment(segment, {
              router: context.options[0],
              layer,
              isInsideInternal,
              isFileName,
            })
          ) {
            context.report({
              node,
              messageId: "invalidSegmentCase",
              data: {
                segment,
                path: parsed.relativePath,
              },
            })
            return
          }

          if (segment === "_") {
            isInsideInternal = true
          }
        }
      },
    }
  },
})
