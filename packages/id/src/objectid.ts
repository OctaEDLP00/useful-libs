import { randomBytes } from './crypto.js'

const OBJECT_ID_RE = /^[0-9a-f]{24}$/

/** 3-byte counter, randomly seeded so separate processes diverge. */
let counter = Math.floor(Math.random() * 0x1000000)

/**
 * Generates a MongoDB-style ObjectId: 24 lowercase hex characters
 * (4-byte timestamp in seconds + 5 random bytes + 3-byte counter).
 *
 * @returns The ObjectId, e.g. `'670b4c2e1f9a8b3d5c6e7f80'`.
 * @example
 * ```ts
 * objectId() // '66f1c0a4b5d8e3f7a1c2d904'
 * ```
 */
export function objectId(): string {
  const seconds = Math.floor(Date.now() / 1000)
  const bytes = [
    Math.floor(seconds / 0x1000000) & 0xff,
    Math.floor(seconds / 0x10000) & 0xff,
    Math.floor(seconds / 0x100) & 0xff,
    seconds & 0xff,
    ...randomBytes(5),
  ]
  counter = (counter + 1) & 0xffffff
  bytes.push((counter >>> 16) & 0xff, (counter >>> 8) & 0xff, counter & 0xff)
  return bytes.map(byte => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Checks whether a value is a lowercase 24-hex ObjectId.
 *
 * @param value - Value to check.
 * @returns `true` when `value` looks like an ObjectId.
 * @example
 * ```ts
 * isObjectId(objectId())          // true
 * isObjectId('66F1C0A4B5D8E3F7')  // false (uppercase)
 * ```
 */
export function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && OBJECT_ID_RE.test(value)
}

/**
 * Decodes the creation time embedded in an ObjectId (second precision).
 *
 * @param value - The ObjectId to decode.
 * @returns The creation date.
 * @throws {TypeError} When `value` is not a valid ObjectId.
 * @example
 * ```ts
 * parseObjectId('507f1f77bcf86cd799439011') // Date 2012-10-17T21:05:59.000Z
 * ```
 */
export function parseObjectId(value: string): Date {
  if (!isObjectId(value)) throw new TypeError(`Invalid ObjectId: ${value}`)
  return new Date(parseInt(value.slice(0, 8), 16) * 1000)
}
