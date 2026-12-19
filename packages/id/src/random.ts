import { randomBytes } from './crypto.js'

/** URL-safe alphabet used by {@link randomId} (nanoid-compatible). */
const URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

/**
 * Generates a random id from an alphabet using `crypto.getRandomValues`.
 *
 * Bytes outside `256 - (256 % alphabet.length)` are discarded, so every
 * character of the alphabet is equally likely (no modulo bias).
 *
 * @param size - Length of the id (positive integer). @default 21
 * @param alphabet - Characters to draw from, 2–256 unique chars. @default URL-safe `A-Za-z0-9_-`
 * @returns The random id.
 * @throws {RangeError} When `size` or `alphabet` is out of range.
 * @example
 * ```ts
 * randomId()          // 'V1StGXR8_Z5jdHi6B-myT' (21 chars)
 * randomId(8)         // 'kA3fZq1p'
 * randomId(6, 'abc')  // 'cbabca'
 * ```
 */
export function randomId(size = 21, alphabet: string = URL_ALPHABET): string {
  if (!Number.isInteger(size) || size < 1)
    throw new RangeError(`size must be a positive integer, received ${size}`)
  if (typeof alphabet !== 'string' || alphabet.length < 2 || alphabet.length > 256)
    throw new RangeError('alphabet must be a string of 2 to 256 characters')

  const limit = 256 - (256 % alphabet.length)
  let id = ''
  while (id.length < size) {
    for (const byte of randomBytes(size)) {
      if (byte >= limit) continue
      id += alphabet[byte % alphabet.length]
      if (id.length === size) break
    }
  }
  return id
}

/** Shared lowercase `8-4-4-4-12` formatter for 16-byte UUIDs. */
function formatUuid(bytes: Uint8Array): string {
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0'))
  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10).join(''),
  ].join('-')
}

/**
 * Generates an RFC 9562 version 4 UUID (lowercase).
 *
 * @returns A random UUID such as `'9f8c8d22-3a1e-4b8a-9c3d-1f2e3d4c5b6a'`.
 * @example
 * ```ts
 * uuid() // '3f1d7b0a-6c92-4e51-8f77-2ab4c6e90d13'
 * ```
 */
export function uuid(): string {
  const bytes = randomBytes(16)
  bytes[6] = (bytes[6] & 0x0f) | 0x40 // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80 // RFC variant
  return formatUuid(bytes)
}

/** Last millisecond timestamp emitted by {@link uuid7} (`-1` before the first call). */
let v7LastTime = -1
/** 74-bit random field of {@link v7LastTime}: `rand_a` (12 bits, bytes 0–1) + `rand_b` (62 bits, bytes 2–9, 2 unused bits at the top). */
const v7Random = new Uint8Array(10)

/** Adds one to the big-endian `[rand_a | rand_b]` field, carrying `rand_b` → `rand_a`. */
function incrementV7(): void {
  for (let i = 9; i >= 3; i--) {
    v7Random[i] = (v7Random[i] + 1) & 0xff
    if (v7Random[i] !== 0) return
  }
  const high = (v7Random[2] + 1) & 0xff
  if (high <= 0x3f) {
    v7Random[2] = high
    return
  }
  v7Random[2] = 0
  const counter = ((((v7Random[0] & 0x0f) << 8) | v7Random[1]) + 1) & 0xfff
  v7Random[0] = (v7Random[0] & 0xf0) | (counter >> 8)
  v7Random[1] = counter & 0xff
}

/**
 * Generates an RFC 9562 version 7 UUID (lowercase): a 48-bit unix timestamp in
 * milliseconds plus random data, laid out so ids sort chronologically as plain
 * strings.
 *
 * Monotonic: within the same millisecond — and across clock rollbacks — the
 * 74-bit random field is incremented instead of re-rolled, mirroring `ulid()`.
 *
 * @returns A time-sortable UUID such as `'01925f6b-8c3d-7a12-9b4e-5f60718293a4'`.
 * @example
 * ```ts
 * const a = uuid7()
 * const b = uuid7()
 * b > a // true, always
 * ```
 */
export function uuid7(): string {
  const now = Date.now()
  if (now > v7LastTime) {
    v7LastTime = now
    const seed = randomBytes(10)
    v7Random[0] = seed[0] & 0x0f
    v7Random[1] = seed[1]
    v7Random.set(seed.subarray(2), 2)
  } else {
    incrementV7()
  }

  const ts = v7LastTime
  const bytes = new Uint8Array(16)
  bytes[0] = (ts / 0x10000000000) & 0xff
  bytes[1] = (ts / 0x100000000) & 0xff
  bytes[2] = (ts / 0x1000000) & 0xff
  bytes[3] = (ts / 0x10000) & 0xff
  bytes[4] = (ts / 0x100) & 0xff
  bytes[5] = ts & 0xff
  bytes[6] = 0x70 | (v7Random[0] & 0x0f) // version 7
  bytes[7] = v7Random[1]
  bytes[8] = 0x80 | (v7Random[2] & 0x3f) // RFC variant + top 6 bits of rand_b
  bytes.set(v7Random.subarray(3), 9)
  return formatUuid(bytes)
}

/**
 * Checks whether a value is a canonical UUID (RFC 9562 versions 1–8, RFC variant).
 *
 * @param value - Value to check.
 * @returns `true` when `value` is a UUID string.
 * @example
 * ```ts
 * isUuid(uuid())  // true
 * isUuid(uuid7()) // true
 * isUuid('nope')  // false
 * ```
 */
export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value)
}
