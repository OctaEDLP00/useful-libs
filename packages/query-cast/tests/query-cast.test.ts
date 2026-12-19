import { describe, it, expect } from 'vitest'
import { queryCast, stringify, castPrimitive } from '../index.js'

describe('queryCast', () => {
  it('parses and casts primitives automatically', () => {
    const params = queryCast('/search?q=react&limit=50&active=true&tags=js,ts')
    expect(params).toEqual({
      q: 'react',
      limit: 50,
      active: true,
      tags: ['js', 'ts'],
    })
  })

  it('parses a bare query string', () => {
    expect(queryCast('a=1&b=hello')).toEqual({ a: 1, b: 'hello' })
  })

  it('parses a URL instance', () => {
    expect(queryCast(new URL('https://example.com/?x=1&y=2'))).toEqual({ x: 1, y: 2 })
  })

  it('parses URLSearchParams', () => {
    expect(queryCast(new URLSearchParams('x=1&y=2'))).toEqual({ x: 1, y: 2 })
  })

  it('strips fragments after the query string', () => {
    expect(queryCast('/search?a=1#section')).toEqual({ a: 1 })
  })

  it('respects autoCast disabled', () => {
    expect(queryCast('/?a=1&b=true', { autoCast: false })).toEqual({ a: '1', b: 'true' })
  })

  it('respects parseArrays disabled', () => {
    expect(queryCast('/?tags=a,b', { parseArrays: false })).toEqual({ tags: 'a,b' })
  })

  it('supports custom array delimiter', () => {
    expect(queryCast('/?tags=a;b;c', { arrayDelimiter: ';' })).toEqual({
      tags: ['a', 'b', 'c'],
    })
  })

  it('supports repeated keys', () => {
    expect(queryCast('/?tag=a&tag=b')).toEqual({ tag: ['a', 'b'] })
  })

  it('supports repeated keys with autoCast disabled', () => {
    expect(queryCast('/?n=1&n=2', { autoCast: false })).toEqual({ n: ['1', '2'] })
  })

  it('applies schema transforms', () => {
    const params = queryCast('/?date=2026-08-17', {
      schema: { date: val => new Date(String(val)) },
    })
    expect(params.date).toBeInstanceOf(Date)
    expect((params.date as Date).getUTCFullYear()).toBe(2026)
  })

  it('applies defaults for missing keys', () => {
    const params = queryCast('/?a=1', { defaults: { b: 10 } })
    expect(params).toEqual({ a: 1, b: 10 })
  })

  it('does not override present keys with defaults', () => {
    const params = queryCast('/?a=1', { defaults: { a: 99 } })
    expect(params.a).toBe(1)
  })

  it('strictNumbers leaves scientific/hex as strings', () => {
    expect(queryCast('/?a=1e5&b=0x10', { strictNumbers: true })).toEqual({
      a: '1e5',
      b: '0x10',
    })
  })

  it('strictNumbers still casts simple numbers', () => {
    expect(queryCast('/?a=42&b=-3.5', { strictNumbers: true })).toEqual({ a: 42, b: -3.5 })
  })

  it('empty value stays empty string', () => {
    expect(queryCast('/?flag')).toEqual({ flag: '' })
  })
})

describe('castPrimitive', () => {
  it('casts booleans', () => {
    expect(castPrimitive('true')).toBe(true)
    expect(castPrimitive('false')).toBe(false)
  })

  it('casts null and undefined', () => {
    expect(castPrimitive('null')).toBeNull()
    expect(castPrimitive('undefined')).toBeUndefined()
  })

  it('casts numbers', () => {
    expect(castPrimitive('42')).toBe(42)
    expect(castPrimitive('3.14')).toBe(3.14)
    expect(castPrimitive('-7')).toBe(-7)
  })

  it('leaves non-numeric strings unchanged', () => {
    expect(castPrimitive('hello')).toBe('hello')
    expect(castPrimitive('1a')).toBe('1a')
  })

  it('leaves whitespace-only strings unchanged', () => {
    expect(castPrimitive('   ')).toBe('   ')
  })

  it('strict mode rejects scientific and hex', () => {
    expect(castPrimitive('1e5', true)).toBe('1e5')
    expect(castPrimitive('0x10', true)).toBe('0x10')
    expect(castPrimitive('Infinity', true)).toBe('Infinity')
    expect(castPrimitive('42', true)).toBe(42)
  })
})

describe('stringify', () => {
  it('serializes primitives', () => {
    expect(stringify({ q: 'react', limit: 50, active: true })).toBe('q=react&limit=50&active=true')
  })

  it('joins arrays with delimiter', () => {
    expect(stringify({ tags: ['js', 'ts'] })).toBe('tags=js%2Cts')
  })

  it('supports custom array delimiter', () => {
    expect(stringify({ tags: ['a', 'b'] }, { arrayDelimiter: ';' })).toBe('tags=a%3Bb')
  })

  it('encodes special characters', () => {
    expect(stringify({ q: 'hello world' })).toBe('q=hello%20world')
  })

  it('can skip encoding', () => {
    expect(stringify({ q: 'hello world' }, { encode: false })).toBe('q=hello world')
  })

  it('serializes dates as ISO strings', () => {
    expect(stringify({ d: new Date('2026-01-01T00:00:00.000Z') })).toBe(
      'd=2026-01-01T00%3A00%3A00.000Z',
    )
  })

  it('skips undefined values', () => {
    expect(stringify({ a: undefined, b: 1 }, { skipUndefined: true })).toBe('b=1')
  })

  it('skips null values', () => {
    expect(stringify({ a: null, b: 1 }, { skipNull: true })).toBe('b=1')
  })

  it('round-trips with queryCast', () => {
    const original = { q: 'react', limit: 50, tags: ['js', 'ts'] }
    const parsed = queryCast(stringify(original))
    expect(parsed).toEqual(original)
  })
})
