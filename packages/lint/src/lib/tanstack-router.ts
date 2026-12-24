const PATHLESS_LAYOUT_REGEX = /^_[a-z0-9]+(?:-[a-z0-9]+)*$/
const DYNAMIC_PARAM_REGEX = /^\$[a-z][a-zA-Z0-9]*$/
const TANSTACK_ROUTE_PART_REGEX =
  /^(?:[a-z0-9]+|\{\$\}|\{\$[a-z][a-zA-Z0-9]*\}|\$[a-z][a-zA-Z0-9]*|\$)(?:-(?:[a-z0-9]+|\{\$\}|\{\$[a-z][a-zA-Z0-9]*\}|\$[a-z][a-zA-Z0-9]*))*$/

export const isTanStackRouteSegment = (candidate: string): boolean => {
  if (candidate === "__root" || candidate === "$") return true
  if (PATHLESS_LAYOUT_REGEX.test(candidate)) return true
  if (DYNAMIC_PARAM_REGEX.test(candidate)) return true

  const parts = candidate.split("[.]")
  return parts.every((part) => part.length > 0 && TANSTACK_ROUTE_PART_REGEX.test(part))
}
