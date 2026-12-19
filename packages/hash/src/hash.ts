import type { HashAlgorithm } from './types.js'

function toBytes(data: string | Uint8Array): Uint8Array {
  return typeof data === 'string' ? new TextEncoder().encode(data) : data
}

function toHex(digest: ArrayBuffer): string {
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Hashes data with the Web Crypto API, returning a lowercase hex digest.
 *
 * Strings are UTF-8 encoded. Requires a secure context in browsers
 * (`crypto.subtle`); always available in Node.js.
 *
 * @param data - Text or bytes to hash.
 * @param algorithm - Digest algorithm. @default 'SHA-256'
 * @example
 * ```ts
 * await hash('abc') // 'ba7816bf...'
 * ```
 */
export async function hash(
  data: string | Uint8Array,
  algorithm: HashAlgorithm = 'SHA-256',
): Promise<string> {
  const digest = await crypto.subtle.digest(algorithm, toBytes(data) as BufferSource)
  return toHex(digest)
}

/**
 * SHA-1 hex digest of text or bytes.
 *
 * @param data - Text or bytes to hash.
 * @example
 * ```ts
 * await sha1('abc') // 'a9993e36...'
 * ```
 */
export async function sha1(data: string | Uint8Array): Promise<string> {
  return hash(data, 'SHA-1')
}

/**
 * SHA-256 hex digest of text or bytes.
 *
 * @param data - Text or bytes to hash.
 * @example
 * ```ts
 * await sha256('abc') // 'ba7816bf...'
 * ```
 */
export async function sha256(data: string | Uint8Array): Promise<string> {
  return hash(data, 'SHA-256')
}
