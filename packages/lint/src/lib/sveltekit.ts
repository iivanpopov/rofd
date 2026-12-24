import type { ParsedRofdPath } from "./paths"

const ROUTE_COMPONENT = /^\+(?:error|(?:page|layout)(?:@[^/]*)?)\.svelte$/
const ROUTE_MODULE = /^\+(?:server|(?:page|layout)(?:\.server)?)\.[jt]s$/
const TEST_SUFFIX = /\.(?:test|spec)(?=\.(?:svelte\.)?[jt]s$)/
const ROUTE_OPTIONS = new Set(["ssr", "csr", "prerender", "trailingSlash", "config"])
const PARAM =
  /\[\[\w+(?:=\w+)?\]\]|\[(?:\.\.\.)?\w+(?:=\w+)?\]|\[(?:x\+[\da-f]{2}|u\+[\da-f]{4,6})\]/gi

export const isKitRouteSegment = (segment: string, isFile: boolean): boolean => {
  if (isFile) {
    return ROUTE_COMPONENT.test(segment) || ROUTE_MODULE.test(segment.replace(TEST_SUFFIX, ""))
  }
  return /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(segment.replaceAll(PARAM, "param"))
}

export const kitSourceBasename = (name: string): string | undefined =>
  /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(?:svelte|server|client|remote)\.[jt]s$/.exec(
    name.replace(TEST_SUFFIX, ""),
  )?.[1]

export const isKitRouteOption = (parsed: ParsedRofdPath, name: string): boolean => {
  const file = parsed.segments.at(-1)
  if (
    parsed.layer !== "routes" ||
    parsed.segments.includes("_") ||
    !file ||
    !ROUTE_MODULE.test(file)
  ) {
    return false
  }
  if (name === "actions") return file.startsWith("+page.server.")
  if (file.startsWith("+server.") && (name === "ssr" || name === "csr")) return false
  return ROUTE_OPTIONS.has(name)
}

export const isKitRouteTestImport = (file: string, source: string): boolean => {
  if (!TEST_SUFFIX.test(file) || !file.startsWith("+")) return false
  const tested = file.replace(TEST_SUFFIX, "").replace(/\.[jt]s$/, "")
  return source === `./${tested}` || source === `./${tested}.ts` || source === `./${tested}.js`
}
