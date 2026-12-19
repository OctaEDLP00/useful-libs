import { randomBytes } from './crypto.js'

/** Crockford base32 alphabet (no I, L, O or U). */
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const ULID_RE = /^[0-9ABCDEFGHJKMNPQRSTVWXYZ]{26}$/

/** Monotonic state: the last timestamp (ms) and its 80-bit random part. */
let lastTime = -1
let lastRandom = ''

/** Encodes a 48-bit timestamp as the 10 leading Crockford base32 chars. */
function encodeTime(time: number): string {
  let out = ''
  let value = time
  for (let i = 0; i < 10; i++) {
    out = CROCKFORD[value % 32] + out
    value = Math.floor(value / 32)
  }
  return out
}

/** Encodes 10 random bytes (80 bits) as the 16 trailing base32 chars. */
function encodeRandom(bytes: Uint8Array): string {
  let out = ''
  let buffer = 0
  let bits = 0
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte
    bits += 8
    while (bits >= 5) {
      bits -= 5
      out += CROCKFORD[(buffer >>> bits) & 31]
    }
  }
  return out
}

/** Adds one (base32, big-endian) to the random part; wraps on overflow. */
function increment(chars: string): string {
  const digits = [...chars]
  for (let i = digits.length - 1; i >= 0; i--) {
    const index = CROCKFORD.indexOf(digits[i])
    if (index < 31) {
      digits[i] = CROCKFORD[index + 1]
      return digits.join('')
    }
    digits[i] = CROCKFORD[0]
  }
  return digits.join('')
}

/**
 * Generates a monotonic ULID: 26 Crockford base32 chars, lexicographically
 * sortable by creation time (48-bit timestamp + 80 random bits).
 *
 * Ids created within the same millisecond — or while the clock rolls back —
 * keep increasing by incrementing the random part instead of re-rolling it.
 *
 * @returns The ULID, e.g. `'01ARZ3NDEKTSV4RRFFQ69G5FAV'`.
 * @example
 * ```ts
 * const a = ulid()
 * const b = ulid()
 * b > a          // true, always
 * a < b          // ids sort chronologically as strings
 * ```
 */
export function ulid(): string {
  const now = Date.now()
  if (now > lastTime) {
    lastTime = now
    lastRandom = encodeRandom(randomBytes(10))
  } else {
    // Same millisecond (or clock rollback): keep counting up.
    lastRandom = increment(lastRandom)
  }
  return encodeTime(lastTime) + lastRandom
}

/**
 * Checks whether a value is a canonical 26-char ULID.
 *
 * @param value - Value to check.
 * @returns `true` when `value` is a ULID string.
 * @example
 * ```ts
 * isUlid(ulid())                      // true
 * isUlid('01arz3ndektsv4rrffq69g5fav') // false (lowercase)
 * ```
 */
export function isUlid(value: unknown): value is string {
  return typeof value === 'string' && ULID_RE.test(value)
}

/**
 * Decodes the creation timestamp embedded in a ULID.
 *
 * @param value - The ULID to decode.
 * @returns The creation date (millisecond precision).
 * @throws {TypeError} When `value` is not a valid ULID.
 * @example
 * ```ts
 * parseUlid(ulid()) // Date ~ now
 * ```
 */
export function parseUlid(value: string): Date {
  if (!isUlid(value)) throw new TypeError(`Invalid ULID: ${value}`)
  let time = 0
  for (const char of value.slice(0, 10)) time = time * 32 + CROCKFORD.indexOf(char)
  return new Date(time)
}
