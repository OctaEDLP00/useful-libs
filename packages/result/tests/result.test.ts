import { describe, it, expect } from 'vitest'
import {
  ok,
  err,
  isOk,
  isErr,
  unwrap,
  unwrapOr,
  map,
  mapErr,
  andThen,
  fromThrowable,
} from '../index.js'

describe('ok / err', () => {
  it('should build Ok and Err values', () => {
    expect(ok(42)).toEqual({ ok: true, value: 42 })
    expect(err('boom')).toEqual({ ok: false, error: 'boom' })
  })
})

describe('isOk / isErr', () => {
  it('should discriminate results', () => {
    expect(isOk(ok(1))).toBe(true)
    expect(isOk(err('x'))).toBe(false)
    expect(isErr(err('x'))).toBe(true)
    expect(isErr(ok(1))).toBe(false)
  })
})

describe('unwrap', () => {
  it('should return the value of Ok', () => {
    expect(unwrap(ok(42))).toBe(42)
  })

  it('should throw the stored error of Err', () => {
    expect(() => unwrap(err('boom'))).toThrow('boom')
  })
})

describe('unwrapOr', () => {
  it('should return value or fallback', () => {
    expect(unwrapOr(ok(42), 0)).toBe(42)
    expect(unwrapOr(err('boom'), 0)).toBe(0)
  })
})

describe('map / mapErr', () => {
  it('should transform Ok and pass Err through', () => {
    expect(map(ok(2), n => n * 3)).toEqual(ok(6))
    expect(map(err('boom'), (n: number) => n * 3)).toEqual(err('boom'))
  })

  it('should transform Err and pass Ok through', () => {
    expect(mapErr(err('boom'), e => `wrapped: ${e}`)).toEqual(err('wrapped: boom'))
    expect(mapErr(ok(2), (e: string) => `wrapped: ${e}`)).toEqual(ok(2))
  })
})

describe('andThen', () => {
  it('should chain on Ok and short-circuit on Err', () => {
    const half = (n: number) => (n % 2 === 0 ? ok(n / 2) : err('odd'))
    expect(andThen(ok(4), half)).toEqual(ok(2))
    expect(andThen(ok(3), half)).toEqual(err('odd'))
    expect(andThen(err('boom'), half)).toEqual(err('boom'))
  })
})

describe('fromThrowable', () => {
  it('should wrap success and failure', () => {
    expect(fromThrowable(() => 42)).toEqual(ok(42))
    expect(fromThrowable(() => JSON.parse('nope'))).toEqual(err(expect.any(SyntaxError)))
  })

  it('should forward arguments', () => {
    const divide = (a: number, b: number) => {
      if (b === 0) throw new Error('div by zero')
      return a / b
    }
    expect(fromThrowable(divide, 4, 2)).toEqual(ok(2))
    expect(fromThrowable(divide, 4, 0)).toEqual(err(expect.any(Error)))
  })
})
