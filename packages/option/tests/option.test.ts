import { describe, it, expect } from 'vitest'
import {
  some,
  none,
  isSome,
  isNone,
  unwrap,
  unwrapOr,
  map,
  andThen,
  fromNullable,
} from '../index.js'

describe('some / none', () => {
  it('should build Some and None values', () => {
    expect(some(42)).toEqual({ some: true, value: 42 })
    expect(none()).toEqual({ some: false })
  })
})

describe('isSome / isNone', () => {
  it('should discriminate options', () => {
    expect(isSome(some(1))).toBe(true)
    expect(isSome(none())).toBe(false)
    expect(isNone(none())).toBe(true)
    expect(isNone(some(1))).toBe(false)
  })
})

describe('unwrap', () => {
  it('should return the value of Some', () => {
    expect(unwrap(some(42))).toBe(42)
  })

  it('should throw on None', () => {
    expect(() => unwrap(none())).toThrow()
  })
})

describe('unwrapOr', () => {
  it('should return value or fallback', () => {
    expect(unwrapOr(some(42), 0)).toBe(42)
    expect(unwrapOr(none(), 0)).toBe(0)
  })
})

describe('map', () => {
  it('should transform Some and pass None through', () => {
    expect(map(some(2), n => n * 3)).toEqual(some(6))
    expect(map(none(), (n: number) => n * 3)).toEqual(none())
  })
})

describe('andThen', () => {
  it('should chain on Some and short-circuit on None', () => {
    const half = (n: number) => (n % 2 === 0 ? some(n / 2) : none())
    expect(andThen(some(4), half)).toEqual(some(2))
    expect(andThen(some(3), half)).toEqual(none())
    expect(andThen(none(), half)).toEqual(none())
  })
})

describe('fromNullable', () => {
  it('should wrap values and nullish into Some/None', () => {
    expect(fromNullable('hi')).toEqual(some('hi'))
    expect(fromNullable(0)).toEqual(some(0))
    expect(fromNullable(false)).toEqual(some(false))
    expect(fromNullable(null)).toEqual(none())
    expect(fromNullable(undefined)).toEqual(none())
  })
})
