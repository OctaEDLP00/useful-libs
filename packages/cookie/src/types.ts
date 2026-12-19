/** Attributes accepted by {@link serialize}. */
interface CookieOptions {
  /** Lifetime in seconds (floored). */
  maxAge?: number
  /** Absolute expiry date. */
  expires?: Date
  /** Cookie path. */
  path?: string
  /** Cookie domain. */
  domain?: string
  /** `SameSite` policy. `None` forces `Secure`. */
  sameSite?: 'Strict' | 'Lax' | 'None'
  /** Adds the `Secure` flag. */
  secure?: boolean
  /** Adds the `HttpOnly` flag. */
  httpOnly?: boolean
}

export type { CookieOptions }
