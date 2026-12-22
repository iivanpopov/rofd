import type { ESTree } from "vite-plus/lint/plugins"

import type { IdentifierNode } from "./ast"
import type { ParsedRofdPath } from "./paths"
import { getStaticKeyName, unwrapExpression } from "./ast"
import { parseRofdPath } from "./paths"

export const CONSTANT_NAME = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/

export const getConstantSource = (filename: string): ParsedRofdPath | null => {
  const parsed = parseRofdPath(filename)
  if (
    !parsed ||
    (parsed.layer !== "app" && parsed.layer !== "common" && parsed.layer !== "modules")
  ) {
    return null
  }
  if (/\.(?:test|spec|browser|gen|d)\.[cm]?[jt]sx?$/.test(filename)) return null
  return parsed
}

export const getConstEnumProperties = (name: string, node: ESTree.Node | null | undefined) => {
  if (!/^[A-Z][a-zA-Z0-9]*$/.test(name) || !/[a-z]/.test(name)) return null
  while (node?.type === "TSSatisfiesExpression") node = node.expression
  if (node?.type !== "TSAsExpression") return null
  const annotation = node.typeAnnotation
  if (
    annotation.type !== "TSTypeReference" ||
    annotation.typeName.type !== "Identifier" ||
    annotation.typeName.name !== "const"
  ) {
    return null
  }
  const object = node.expression
  if (object.type !== "ObjectExpression" || object.properties.length === 0) return null
  const stringProps: {
    keyNode: ESTree.Node
    valueNode: ESTree.Node
    key: string
    value: string
  }[] = []

  for (const prop of object.properties) {
    if (prop.type !== "Property" || prop.method || prop.kind !== "init") return null
    if (prop.value.type !== "Literal" || typeof prop.value.value !== "string") return null
    const key = getStaticKeyName(prop.key)
    if (!key) return null
    stringProps.push({
      keyNode: prop.key,
      valueNode: prop.value,
      key,
      value: prop.value.value,
    })
  }

  return stringProps
}

export const isStaticData = (
  expression: ESTree.Node | null | undefined,
  allowPascalIdentifier = false,
): boolean => {
  const node = unwrapExpression(expression)
  switch (node?.type) {
    case "Literal":
      return true
    case "Identifier":
      return (
        CONSTANT_NAME.test(node.name) ||
        (allowPascalIdentifier && /^[A-Z][a-zA-Z0-9]*$/.test(node.name))
      )
    case "MemberExpression":
      return (
        node.object.type === "Identifier" &&
        !node.computed &&
        node.property.type === "Identifier" &&
        CONSTANT_NAME.test(node.property.name)
      )
    case "CallExpression":
      return (
        node.callee.type === "MemberExpression" &&
        !node.callee.computed &&
        node.callee.object.type === "Identifier" &&
        node.callee.object.name === "Object" &&
        node.callee.property.type === "Identifier" &&
        node.callee.property.name === "freeze" &&
        node.arguments.length === 1 &&
        isStaticData(node.arguments[0], allowPascalIdentifier)
      )
    case "TemplateLiteral":
      return node.expressions.every((expr) => isStaticData(expr, allowPascalIdentifier))
    case "UnaryExpression":
      return (
        ["+", "-", "!", "~"].includes(node.operator) &&
        isStaticData(node.argument, allowPascalIdentifier)
      )
    case "BinaryExpression":
      return (
        isStaticData(node.left, allowPascalIdentifier) &&
        isStaticData(node.right, allowPascalIdentifier)
      )
    case "ArrayExpression":
      return node.elements.every((element) => isStaticData(element, true))
    case "SpreadElement":
      return isStaticData(node.argument, allowPascalIdentifier)
    case "ObjectExpression":
      return node.properties.every((prop) =>
        prop.type === "SpreadElement"
          ? isStaticData(prop.argument, true)
          : prop.kind === "init" &&
            !prop.method &&
            (!prop.computed || isStaticData(prop.key, allowPascalIdentifier)) &&
            isStaticData(prop.value, true),
      )
    default:
      return false
  }
}

const isCompoundNamespace = (name: string, expression: ESTree.Node | null | undefined): boolean => {
  if (!/^[A-Z][a-zA-Z0-9]*$/.test(name) || !/[a-z]/.test(name)) return false
  const node = unwrapExpression(expression)
  if (node?.type !== "ObjectExpression" || node.properties.length === 0) return false
  return node.properties.every((prop) => {
    if (prop.type !== "Property" || prop.computed || prop.method || prop.kind !== "init") {
      return false
    }
    const key = getStaticKeyName(prop.key)
    const value = unwrapExpression(prop.value)
    return (
      key !== null &&
      /^[A-Z][a-zA-Z0-9]*$/.test(key) &&
      value?.type === "Identifier" &&
      /^[A-Z][a-zA-Z0-9]*$/.test(value.name)
    )
  })
}

export const getModuleConstants = (program: ESTree.Program) => {
  const exported = new Set<string>()
  const aliases = new Map<string, IdentifierNode[]>()
  const constants: { id: IdentifierNode; isEnum: boolean }[] = []

  for (const statement of program.body) {
    const isExport = statement.type === "ExportNamedDeclaration"
    if (isExport && !statement.source && statement.exportKind !== "type") {
      for (const specifier of statement.specifiers) {
        if (specifier.type !== "ExportSpecifier" || specifier.exportKind === "type") continue
        const local = getStaticKeyName(specifier.local)
        if (!local) continue
        exported.add(local)
        const alias = specifier.exported
        if (alias.type === "Identifier" && alias.name !== local && alias.name !== "default") {
          const names = aliases.get(local) ?? []
          names.push(alias)
          aliases.set(local, names)
        }
      }
    }

    const declaration = isExport ? statement.declaration : statement
    if (declaration?.type !== "VariableDeclaration" || declaration.kind !== "const") continue
    for (const { id, init } of declaration.declarations) {
      if (id.type !== "Identifier") continue
      if (isCompoundNamespace(id.name, init)) continue
      if (!isStaticData(init)) continue
      if (isExport) exported.add(id.name)
      constants.push({ id, isEnum: !!getConstEnumProperties(id.name, init) })
    }
  }
  return constants.map((constant) => ({
    ...constant,
    aliases: aliases.get(constant.id.name) ?? [],
    isExported: exported.has(constant.id.name),
  }))
}
