import { describe, it, expect } from 'vitest'
import { toCamel, toPascal, toSnake, toKebab, toConstant, convertCase } from '../index.js'

describe('case converters', () => {
  it('should convert mixed input to camelCase', () => {
    expect(toCamel('foo-bar_baz qux')).toBe('fooBarBazQux')
    expect(toCamel('FooBar')).toBe('fooBar')
    expect(toCamel('already_snake')).toBe('alreadySnake')
  })

  it('should convert mixed input to PascalCase', () => {
    expect(toPascal('foo-bar_baz qux')).toBe('FooBarBazQux')
  })

  it('should convert mixed input to snake_case', () => {
    expect(toSnake('foo-bar_baz qux')).toBe('foo_bar_baz_qux')
    expect(toSnake('FooBar')).toBe('foo_bar')
  })

  it('should convert mixed input to kebab-case', () => {
    expect(toKebab('foo-bar_baz qux')).toBe('foo-bar-baz-qux')
  })

  it('should convert mixed input to CONSTANT_CASE', () => {
    expect(toConstant('foo-bar_baz qux')).toBe('FOO_BAR_BAZ_QUX')
  })

  it('should split acronym boundaries', () => {
    expect(toCamel('HTMLParser')).toBe('htmlParser')
    expect(toSnake('HTMLParser')).toBe('html_parser')
  })

  it('should return empty string when no words remain', () => {
    expect(toCamel('')).toBe('')
    expect(toPascal('---')).toBe('')
    expect(toSnake('!!!')).toBe('')
    expect(toKebab('')).toBe('')
    expect(toConstant('')).toBe('')
  })

  it('should dispatch through convertCase', () => {
    expect(convertCase('camel', 'foo bar')).toBe('fooBar')
    expect(convertCase('pascal', 'foo bar')).toBe('FooBar')
    expect(convertCase('snake', 'foo bar')).toBe('foo_bar')
    expect(convertCase('kebab', 'foo bar')).toBe('foo-bar')
    expect(convertCase('constant', 'foo bar')).toBe('FOO_BAR')
  })
})
