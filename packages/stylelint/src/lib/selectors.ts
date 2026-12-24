import type { AtRule, Node, Rule } from "postcss"
import selectorParser from "postcss-selector-parser"

const CSS_MODULE_FILE = /\.module\.(?:css|scss|sass|less)$/i

export interface ClassToken {
  name: string
  sourceIndex: number
  isInsideGlobal: boolean
}

export interface AttributeToken {
  isInsideGlobal: boolean
  name: string
  operator: string | null
  value: string | null
  raw: string
  sourceIndex: number
}

export interface GlobalPseudoToken {
  value: string
  sourceIndex: number
}

export const isCssModuleFile = (filePath?: string): boolean => {
  if (!filePath) return false
  return CSS_MODULE_FILE.test(filePath)
}

export const isScopedStyleFile = (filePath?: string): boolean =>
  isCssModuleFile(filePath) || !!filePath?.endsWith(".svelte")

export const isInsideGlobalBlock = (rule: Rule): boolean => {
  let parent: Node | undefined = rule.parent
  while (parent) {
    if (parent.type === "rule" && /(?:^|\s):global\s*$/.test((parent as Rule).selector)) return true
    parent = parent.parent
  }
  return false
}

const isGlobalSelector = (node: selectorParser.Node): boolean => {
  let current: selectorParser.Node | NonNullable<selectorParser.Node["parent"]> = node
  while (current.parent) {
    if (current.type === "pseudo" && current.value === ":global") return true
    // WHY: Bare :global unscopes the remaining selector up to the next comma in Svelte.
    let previous = current.prev()
    while (previous) {
      if (
        previous.type === "pseudo" &&
        previous.value === ":global" &&
        previous.nodes.length === 0
      ) {
        return true
      }
      previous = previous.prev()
    }
    current = current.parent
  }
  return false
}

export const extractClassTokens = (selector: string): ClassToken[] => {
  const tokens: ClassToken[] = []

  try {
    selectorParser((root) => {
      root.walkClasses((classNode) => {
        tokens.push({
          name: classNode.value,
          sourceIndex: classNode.sourceIndex,
          isInsideGlobal: isGlobalSelector(classNode),
        })
      })
    }).processSync(selector)
  } catch {
    return []
  }

  return tokens
}

export const extractAttributeTokens = (selector: string): AttributeToken[] => {
  const tokens: AttributeToken[] = []

  try {
    selectorParser((root) => {
      root.walkAttributes((attrNode) => {
        tokens.push({
          isInsideGlobal: isGlobalSelector(attrNode),
          name: attrNode.attribute,
          operator: attrNode.operator ?? null,
          value: attrNode.value ?? null,
          raw: attrNode.toString(),
          sourceIndex: attrNode.sourceIndex,
        })
      })
    }).processSync(selector)
  } catch {
    return []
  }

  return tokens
}

export const extractGlobalPseudos = (selector: string): GlobalPseudoToken[] => {
  const tokens: GlobalPseudoToken[] = []

  try {
    selectorParser((root) => {
      root.walkPseudos((pseudoNode) => {
        if (pseudoNode.value === ":global") {
          tokens.push({
            value: pseudoNode.toString(),
            sourceIndex: pseudoNode.sourceIndex,
          })
        }
      })
    }).processSync(selector)
  } catch {
    return []
  }

  return tokens
}

export const isTopLevelRule = (rule: Rule): boolean => {
  let current: Node | undefined = rule.parent
  while (current) {
    if (current.type === "rule") return false
    if (current.type === "atrule" && (current as AtRule).name === "keyframes") return false
    current = current.parent
  }
  return true
}

export const fileBaseNameToCamelCase = (filePath: string | undefined): string | null => {
  if (!filePath) return null
  const normalized = filePath.replaceAll("\\", "/")
  const fileName = normalized.slice(normalized.lastIndexOf("/") + 1)
  const baseName = fileName.replace(CSS_MODULE_FILE, "").replace(/\.[^.]+$/, "")
  if (baseName.length === 0 || baseName === "index") return null
  return baseName.replaceAll(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase())
}
