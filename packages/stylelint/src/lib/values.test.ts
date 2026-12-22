import { expect, it } from 'vite-plus/test'

import { findRawColors, isColorProperty, stripVarCalls } from './values'

it('isColorProperty identifies color properties and skips custom properties', () => {
  expect(isColorProperty('color')).toBe(true)
  expect(isColorProperty('background-color')).toBe(true)
  expect(isColorProperty('border')).toBe(true)
  expect(isColorProperty('box-shadow')).toBe(true)
  expect(isColorProperty('--color-accent')).toBe(false)
  expect(isColorProperty('padding')).toBe(false)
})

it('stripVarCalls removes var(...) expressions including nested parentheses', () => {
  expect(stripVarCalls('1px solid var(--color-border)')).toBe('1px solid  ')
  expect(stripVarCalls('color-mix(in srgb, var(--color-accent) 12%, transparent)')).toBe(
    'color-mix(in srgb,   12%, transparent)',
  )
})

it('findRawColors detects hex, functional, and named colors while allowing tokens and keywords', () => {
  expect(findRawColors('var(--color-text)')).toEqual([])
  expect(findRawColors('transparent')).toEqual([])
  expect(findRawColors('currentColor')).toEqual([])
  expect(findRawColors('1px solid var(--color-border)')).toEqual([])
  expect(findRawColors('#ff0000')).toEqual(['#ff0000'])
  expect(findRawColors('rgb(15 23 42 / 0.45)')).toEqual(['rgb()'])
  expect(findRawColors('1px solid red')).toEqual(['red'])
  expect(findRawColors('linear-gradient(90deg, var(--a), #fff)')).toEqual(['#fff'])
})
