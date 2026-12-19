import { describe, it, expect } from 'vitest'
import { parse, serialize } from '../index.js'

describe('parse', () => {
  it('should parse name=value pairs', () => {
    expect(parse('a=1; b=2')).toEqual({ a: '1', b: '2' })
  })

  it('should keep equal signs inside values', () => {
    expect(parse('a=b=c')).toEqual({ a: 'b=c' })
  })

  it('should decode percent-encoded values', () => {
    expect(parse('x=%20%3B')).toEqual({ x: ' ;' })
  })

  it('should keep malformed encodings raw', () => {
    expect(parse('x=%E0%A4%A')).toEqual({ x: '%E0%A4%A' })
  })

  it('should skip segments without equal sign', () => {
    expect(parse('a=1; Secure; b=2')).toEqual({ a: '1', b: '2' })
  })

  it('should keep the first duplicate', () => {
    expect(parse('a=1; a=2')).toEqual({ a: '1' })
  })

  it('should return empty object for empty header', () => {
    expect(parse('')).toEqual({})
    expect(parse('   ')).toEqual({})
  })
})

describe('serialize', () => {
  it('should serialize a basic pair', () => {
    expect(serialize('a', '1')).toBe('a=1')
  })

  it('should encode the value', () => {
    expect(serialize('x', 'a b')).toBe('x=a%20b')
  })

  it('should append attributes', () => {
    expect(
      serialize('id', '7', {
        maxAge: 3600,
        path: '/',
        domain: 'example.com',
        secure: true,
        httpOnly: true,
        sameSite: 'Lax',
      }),
    ).toBe('id=7; Max-Age=3600; Domain=example.com; Path=/; Secure; HttpOnly; SameSite=Lax')
  })

  it('should serialize expires dates as UTC', () => {
    const date = new Date('2030-01-01T00:00:00.000Z')
    expect(serialize('a', '1', { expires: date })).toBe(`a=1; Expires=${date.toUTCString()}`)
  })

  it('should floor fractional maxAge', () => {
    expect(serialize('a', '1', { maxAge: 1.9 })).toBe('a=1; Max-Age=1')
  })

  it('should force Secure with SameSite=None', () => {
    expect(serialize('a', '1', { sameSite: 'None' })).toBe('a=1; Secure; SameSite=None')
  })
})
