import { defineRule } from "vite-plus/lint/plugins"

import { parseRofdPath, stripFileExtensions } from "../../lib/paths"

const KEBAB_CASE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ROUTE_GROUP_REGEX = /^\([a-z0-9]+(?:-[a-z0-9]+)*\)$/
const PATHLESS_LAYOUT_REGEX = /^_[a-z0-9]+(?:-[a-z0-9]+)*$/
const DYNAMIC_PARAM_REGEX = /^\$[a-z][a-zA-Z0-9]*$/
const TANSTACK_ROUTE_PART_REGEX =
  /^(?:[a-z0-9]+|\{\$\}|\{\$[a-z][a-zA-Z0-9]*\}|\$[a-z][a-zA-Z0-9]*|\$)(?:-(?:[a-z0-9]+|\{\$\}|\{\$[a-z][a-zA-Z0-9]*\}|\$[a-z][a-zA-Z0-9]*))*$/

const CONVENTIONAL_FILES = new Set(["README", "AGENTS", "CLAUDE", "LICENSE", "Dockerfile"])

const isTanStackRouteSegment = (candidate: string): boolean => {
  if (candidate === "__root" || candidate === "$") return true
  if (ROUTE_GROUP_REGEX.test(candidate)) return true
  if (PATHLESS_LAYOUT_REGEX.test(candidate)) return true
  if (DYNAMIC_PARAM_REGEX.test(candidate)) return true

  const parts = candidate.split("[.]")
  return parts.every((part) => part.length > 0 && TANSTACK_ROUTE_PART_REGEX.test(part))
}

const isValidSegment = (
  segment: string,
  options: {
    layer: string | null
    isInsideInternal: boolean
    isFileName: boolean
  },
): boolean => {
  if (segment === "_") return true

  const candidate = options.isFileName ? stripFileExtensions(segment) : segment

  if (options.isFileName && CONVENTIONAL_FILES.has(candidate)) return true
  if (KEBAB_CASE_REGEX.test(candidate)) return true

  if (options.layer === "app" && !options.isInsideInternal) {
    if (isTanStackRouteSegment(candidate)) return true
  }

  if (options.layer === "api" && !options.isInsideInternal) {
    if (DYNAMIC_PARAM_REGEX.test(candidate)) return true
  }

  return false
}

export const filenameCaseRule = defineRule({
  meta: {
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

        let isInsideInternal = false
        for (let i = 0; i < parsed.segments.length; i += 1) {
          const segment = parsed.segments[i]
          const isFileName = i === parsed.segments.length - 1

          if (!isValidSegment(segment, { layer: parsed.layer, isInsideInternal, isFileName })) {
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
