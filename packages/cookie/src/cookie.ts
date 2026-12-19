import type { CookieOptions } from './types.js'

function decode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * Parses a `Cookie` header into name/value pairs.
 *
 * Segments without `=` are skipped and the first occurrence wins
 * on duplicates. Values are percent-decoded, falling back to raw
 * text when decoding fails.
 *
 * @param header - Raw `Cookie` header value.
 * @returns Object mapping names to values.
 * @example
 * ```ts
 * parse('a=1; b=2') // { a: '1', b: '2' }
 * ```
 */
export function parse(header: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const segment of header.split(';')) {
    const eq = segment.indexOf('=')
    if (eq <= 0) continue
    const name = segment.slice(0, eq).trim()
    if (!name || name in out) continue
    out[name] = decode(segment.slice(eq + 1).trim())
  }
  return out
}

/**
 * Serializes a name/value pair into a `Set-Cookie` string.
 *
 * @param name - Cookie name.
 * @param value - Cookie value (percent-encoded).
 * @param options - `Max-Age`, `Expires`, `Domain`, `Path`, flags.
 * @returns The `Set-Cookie` header value.
 * @example
 * ```ts
 * serialize('id', '7', { maxAge: 3600, path: '/' })
 * // 'id=7; Max-Age=3600; Path=/'
 * ```
 */
export function serialize(name: string, value: string, options: CookieOptions = {}): string {
  const { maxAge, expires, path, domain, sameSite, secure, httpOnly } = options
  let out = `${name}=${encodeURIComponent(value)}`
  if (maxAge !== undefined) out += `; Max-Age=${Math.floor(maxAge)}`
  if (expires !== undefined) out += `; Expires=${expires.toUTCString()}`
  if (domain !== undefined) out += `; Domain=${domain}`
  if (path !== undefined) out += `; Path=${path}`
  if (secure || sameSite === 'None') out += '; Secure'
  if (httpOnly) out += '; HttpOnly'
  if (sameSite !== undefined) out += `; SameSite=${sameSite}`
  return out
}
