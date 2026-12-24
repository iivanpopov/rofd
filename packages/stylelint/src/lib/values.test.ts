import { expect, it } from "vite-plus/test"

import { findRawColors, isColorProperty, stripVarCalls } from "./values"

it("Should identify color properties and skip custom properties", () => {
  const cases: Array<[string, boolean]> = [
    ["color", true],
    ["background-color", true],
    ["border", true],
    ["box-shadow", true],
    ["--color-accent", false],
    ["padding", false],
  ]

  cases.forEach(([prop, expected]) => {
    expect(isColorProperty(prop)).toBe(expected)
  })
})

it("Should remove var(...) expressions including nested parentheses", () => {
  expect(stripVarCalls("1px solid var(--color-border)")).toBe("1px solid  ")
  expect(stripVarCalls("color-mix(in srgb, var(--color-accent) 12%, transparent)")).toBe(
    "color-mix(in srgb,   12%, transparent)",
  )
})

it("Should detect hex, functional, and named colors while allowing tokens and keywords", () => {
  ;["var(--color-text)", "transparent", "currentColor", "1px solid var(--color-border)"].forEach(
    (value) => {
      expect(findRawColors(value)).toStrictEqual([])
    },
  )

  expect(findRawColors("#ff0000")).toStrictEqual(["#ff0000"])
  expect(findRawColors("rgb(15 23 42 / 0.45)")).toStrictEqual(["rgb()"])
  expect(findRawColors("1px solid red")).toStrictEqual(["red"])
  expect(findRawColors("linear-gradient(90deg, var(--a), #fff)")).toStrictEqual(["#fff"])
})
