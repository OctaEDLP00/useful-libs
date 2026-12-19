import { describe, expect, it, vi } from 'vitest'
import { deserializeJson, serializeJson, SerializationError } from '../src/index.js'

describe('serializeJson / deserializeJson', () => {
  it.each([
    ['object', { theme: 'dark', nested: { list: [1, 2, 3] } }],
    ['array', [1, 'two', null, true]],
    ['string', 'hello'],
    ['number', 42.5],
    ['boolean', true],
    ['null', null],
    ['unicode', { text: 'Hola, mundo 🌍 — ñandú' }],
  ])('should round-trip %s values', (_label, value) => {
    expect(deserializeJson(serializeJson(value))).toEqual(value)
  })

  it('should encode JSON as UTF-8', () => {
    const bytes = serializeJson({ text: 'ñ' })

    expect(new TextDecoder().decode(bytes)).toBe('{"text":"ñ"}')
    expect(bytes).toBeInstanceOf(Uint8Array)
  })

  it.each([
    ['undefined', undefined],
    ['function', () => undefined],
    ['symbol', Symbol('x')],
  ])('should reject a top-level %s', (_label, value) => {
    expect(() => serializeJson(value)).toThrow(SerializationError)
  })

  it('should reject BigInt values with the original cause', () => {
    const error = captureError(() => serializeJson({ value: 1n }))

    expect(error).toBeInstanceOf(SerializationError)
    expect((error as SerializationError).cause).toBeInstanceOf(TypeError)
  })

  it('should reject circular references with the original cause', () => {
    const value: Record<string, unknown> = {}
    value.self = value

    const error = captureError(() => serializeJson(value))

    expect(error).toBeInstanceOf(SerializationError)
    expect((error as SerializationError).cause).toBeInstanceOf(TypeError)
  })

  it('should reject malformed JSON with the parse cause', () => {
    const error = captureError(() => deserializeJson(new TextEncoder().encode('{')))

    expect(error).toBeInstanceOf(SerializationError)
    expect((error as SerializationError).cause).toBeInstanceOf(SyntaxError)
  })

  it('should reject invalid UTF-8', () => {
    const error = captureError(() => deserializeJson(Uint8Array.of(0xff, 0xfe)))

    expect(error).toBeInstanceOf(SerializationError)
    expect((error as SerializationError).cause).toBeInstanceOf(TypeError)
  })

  it('should fail with a typed error when TextEncoder is missing', () => {
    vi.stubGlobal('TextEncoder', undefined)

    expect(() => serializeJson({ ok: true })).toThrow(SerializationError)
  })

  it('should fail with a typed error when TextDecoder is missing', () => {
    vi.stubGlobal('TextDecoder', undefined)

    expect(() => deserializeJson(new Uint8Array(0))).toThrow(SerializationError)
  })
})

function captureError(fn: () => unknown): unknown {
  try {
    fn()
  } catch (error) {
    return error
  }
  throw new Error('Expected the function to throw')
}
